<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

use Kris\Plugin\Context;
use Kris\Plugin\Items;

/** Gli endpoint del sito (config, giorni, slot, prenota, dettaglio, annulla) e i blocchi. */
final class PublicApi
{
    public function __construct(private Context $kris, private Store $store, private Mailer $mailer)
    {
    }

    private static function lang(array $req): string
    {
        return (string) ($req['body']['lang'] ?? $req['query']['lang'] ?? $req['lang'] ?? 'it');
    }

    private static function json(int $status, array $data): array
    {
        return ['status' => $status, 'json' => ['ok' => $status < 400] + $data];
    }

    // --- lettura -------------------------------------------------------------

    /** Quello che serve al modulo per partire. */
    public function config(array $req): array
    {
        return self::json(200, $this->configData(self::lang($req)));
    }

    public function configData(string $lang): array
    {
        $c = $this->store->config();
        $l = Texts::lang($lang);
        $terms = $c['terms'][$lang] ?? $c['terms'][$l] ?? $c['terms']['it'];
        $calendar = Calendar::fromStore($this->store, []);
        return [
            'lang' => $lang,
            'min_people' => max(1, (int) $c['rules']['min_people']),
            'max_people' => max(1, (int) $c['rules']['max_people']),
            'notes' => $c['settings']['notes_field'] === true,
            'terms_label' => (string) ($terms['label'] ?? ''),
            'terms_html' => $this->kris->renderString('{{t}}', ['t' => (string) ($terms['text'] ?? '')], ['t' => 'richtext']),
            'terms_version' => (int) $c['terms']['version'],
            'today' => $calendar->today(),
            'last_day' => $calendar->now()->modify('+' . max(0, (int) $c['rules']['horizon_days']) . ' days')->format('Y-m-d'),
            'business_phone' => (string) $c['settings']['business_phone'],
            'privacy_url' => $this->privacyUrl(),
            'form_token' => $this->kris->formToken('prenota'),
            'ui' => Texts::ui($lang),
        ];
    }

    /** La pagina dell'informativa privacy, se il sito ne ha una nella sitemap. */
    private function privacyUrl(): string
    {
        try {
            $lang = $this->kris->language();
            $urls = $this->kris->urls('kris_legal', 0);
        } catch (\Throwable) {
            return '';
        }
        $match = array_values(array_filter($urls, fn($u) => str_contains((string) $u, 'privacy')));
        if (!$match) return '';
        foreach ($match as $u) if (str_contains($u, '/' . $lang . '/')) return $u;
        return $match[0];
    }

    private static function people(array $req, array $rules): int
    {
        $n = (int) ($req['query']['persone'] ?? $req['body']['persone'] ?? $rules['min_people']);
        return max((int) $rules['min_people'], min((int) $rules['max_people'], $n));
    }

    public function days(array $req): array
    {
        $ym = (string) ($req['query']['mese'] ?? '');
        if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $ym) !== 1) return self::json(400, ['error' => 'mese non valido']);
        $calendar = Calendar::fromStore($this->store);
        return self::json(200, ['month' => $ym, 'days' => $calendar->month($ym, self::people($req, $this->store->config()['rules']))]);
    }

    public function slots(array $req): array
    {
        $date = (string) ($req['query']['data'] ?? '');
        if (!Store::isDate($date)) return self::json(400, ['error' => 'data non valida']);
        $calendar = Calendar::fromStore($this->store);
        return self::json(200, $calendar->public($date, self::people($req, $this->store->config()['rules'])));
    }

    // --- prenotazione ----------------------------------------------------------

    public function book(array $req): array
    {
        $b = $req['body'];
        $lang = self::lang($req);
        if (!in_array($lang, $this->kris->languages(), true)) $lang = $this->kris->languages()[0] ?? 'it';
        // Campo esca: i robot lo compilano, le persone non lo vedono
        if (trim((string) ($b['sito_web'] ?? '')) !== '') return self::json(200, ['status' => 'pending', 'code' => '']);
        $config = $this->store->config();
        $rules = $config['rules'];
        $str = fn(string $k, int $max) => mb_substr(trim(preg_replace('/\s+/u', ' ', (string) ($b[$k] ?? '')) ?? ''), 0, $max);
        $data = [
            'date' => (string) ($b['data'] ?? ''), 'time' => (string) ($b['ora'] ?? ''), 'people' => (int) ($b['persone'] ?? 0),
            'first_name' => $str('nome', 60), 'last_name' => $str('cognome', 60), 'phone' => $str('telefono', 30),
            'email' => mb_strtolower($str('email', 120)), 'notes' => $config['settings']['notes_field'] === true ? $str('note', 500) : '',
        ];
        $errors = [];
        foreach (['first_name' => 'nome', 'last_name' => 'cognome', 'phone' => 'telefono', 'email' => 'email'] as $k => $field) {
            if ($data[$k] === '') $errors[$field] = Texts::msg('required', $lang);
        }
        if (!isset($errors['email']) && !Mailer::validEmail($data['email'])) $errors['email'] = Texts::msg('email', $lang);
        if (!isset($errors['telefono']) && preg_match('/^\+?[0-9 ().\/-]{6,30}$/', $data['phone']) !== 1) $errors['telefono'] = Texts::msg('phone', $lang);
        if (!filter_var($b['condizioni'] ?? false, FILTER_VALIDATE_BOOLEAN)) $errors['condizioni'] = Texts::msg('terms', $lang);
        if ($data['people'] < (int) $rules['min_people'] || $data['people'] > (int) $rules['max_people']) {
            $errors['persone'] = Texts::msg('people', $lang, ['min' => $rules['min_people'], 'max' => $rules['max_people']]);
        }
        if (!Store::isDate($data['date']) || !Store::isTime($data['time'])) $errors['ora'] = Texts::msg('slot_invalid', $lang);
        if ($errors) return self::json(422, ['errors' => $errors]);

        $mode = Store::initialStatus($config['settings'], $data['people']);
        $tz = $this->store->timezone($config['settings']);
        // I link per approvare o annullare dall'email: nell'archivio resta solo l'impronta del gettone
        $tokens = [];
        $review = [];
        foreach (Mailer::reviewers($config) as $to) {
            [$tokens[$to], $hash] = Store::newToken();
            $review[] = ['hash' => $hash, 'to' => $to];
        }
        $result = $this->store->bookings()->atomic(function (Items $items) use ($data, $lang, $mode, $config, $tz, $review): array {
            // Sotto il lock dell'archivio: la capienza si controlla sulle prenotazioni di adesso
            $all = $this->store->allBookings();
            $calendar = Calendar::fromStore($this->store, $all);
            if (!$calendar->bookable($data['date'], $data['time'], $data['people'])) return ['gone' => true];
            foreach ($all as $other) {
                if (in_array($other['status'] ?? '', Store::ACTIVE, true) && ($other['email'] ?? '') === $data['email']
                    && $other['date'] === $data['date'] && $other['time'] === $data['time']) return ['duplicate' => true];
            }
            $b = $data + [
                'internal_notes' => '', 'lang' => $lang, 'source' => 'site', 'status' => $mode, 'code' => $this->store->newCode($all),
                'token_hash' => '', 'terms_version' => (int) $config['terms']['version'], 'reason' => '',
                'created_at' => (new \DateTimeImmutable('now', $tz))->format('Y-m-d H:i'), 'history' => [], 'emails' => [], 'anonymized' => false,
                'review' => $review,
            ];
            Store::log($b, 'Prenotata dal sito, condizioni accettate (versione ' . $b['terms_version'] . ')', '', $tz);
            return ['booking' => $this->store->saveBooking($b)];
        });
        if (!empty($result['duplicate'])) return self::json(409, ['error' => Texts::msg('duplicate', $lang)]);
        if (!empty($result['gone'])) {
            $calendar = Calendar::fromStore($this->store);
            return self::json(409, ['error' => Texts::msg('slot_gone', $lang), 'slots' => $calendar->public($data['date'], $data['people'])]);
        }
        $b = $result['booking'];
        $this->mailer->sendBooking($mode === 'pending' ? 'received' : 'confirm', $b, $config);
        $this->store->saveBooking($b);
        $this->mailer->notifyAdmin($b, $config, $mode === 'pending' ? 'Da approvare' : '', $tokens);
        return self::json(200, [
            'status' => $mode, 'code' => $b['code'],
            'summary' => ['date' => $b['date'], 'date_label' => Texts::date($b['date'], $lang), 'time' => $b['time'], 'people' => $b['people']],
        ]);
    }

    // --- gestione dal link -------------------------------------------------------

    private function fromToken(array $req): ?array
    {
        $t = (string) ($req['body']['t'] ?? $req['query']['t'] ?? '');
        if (preg_match('/^[A-Za-z0-9_-]{20,64}$/', $t) !== 1) return null;
        return $this->store->byTokenHash(hash('sha256', $t));
    }

    public function detail(array $req): array
    {
        $lang = self::lang($req);
        $b = $this->fromToken($req);
        if (!$b) return self::json(404, ['error' => Texts::msg('token', $lang)]);
        return self::json(200, $this->summary($b, $lang));
    }

    private function summary(array $b, string $lang): array
    {
        $config = $this->store->config();
        $calendar = Calendar::fromStore($this->store, []);
        $until = $calendar->cancelUntil($b['date'], $b['time']);
        $past = "{$b['date']} {$b['time']}" < $calendar->nowString();
        $active = in_array($b['status'], ['pending', 'confirmed'], true);
        $state = !$active ? ($b['status'] === 'cancelled' || $b['status'] === 'rejected' ? 'cancelled' : 'past') : ($past ? 'past' : ($calendar->nowString() > $until ? 'too_late' : 'active'));
        return [
            'state' => $state, 'status' => $b['status'], 'code' => $b['code'], 'people' => (int) $b['people'],
            'date' => $b['date'], 'date_label' => Texts::date($b['date'], $lang), 'time' => $b['time'],
            'name' => trim($b['first_name'] . ' ' . $b['last_name']),
            'cancel_until' => Texts::date(substr($until, 0, 10), $lang, false) . ', ' . substr($until, 11),
            'business_phone' => (string) $config['settings']['business_phone'],
            'message' => match ($state) { 'cancelled' => Texts::msg('already', $lang), 'past' => Texts::msg('past', $lang), 'too_late' => Texts::msg('too_late', $lang), default => '' },
        ];
    }

    public function cancel(array $req): array
    {
        $lang = self::lang($req);
        $found = $this->fromToken($req);
        if (!$found) return self::json(404, ['error' => Texts::msg('token', $lang)]);
        $config = $this->store->config();
        $tz = $this->store->timezone($config['settings']);
        $b = $this->store->bookings()->atomic(function () use ($found, $lang, $tz) {
            $b = $this->store->booking($found['id']);
            if (!$b || $this->summary($b, $lang)['state'] !== 'active') return null;
            $b['status'] = 'cancelled';
            Store::log($b, 'Annullata dal cliente con il link', '', $tz);
            return $this->store->saveBooking($b);
        });
        if (!$b) return self::json(409, $this->summary($this->store->booking($found['id']) ?? $found, $lang) + ['error' => Texts::msg('too_late', $lang)]);
        $this->mailer->sendBooking('cancelled', $b, $config);
        $this->store->saveBooking($b);
        $this->mailer->notifyAdmin($b, $config, 'Annullata dal cliente');
        return self::json(200, $this->summary($b, $lang) + ['notice' => Texts::msg('cancelled', $lang)]);
    }

    // --- approvare e annullare dall'email --------------------------------------------

    /** Cosa si può decidere dal link: decisione => [stato di partenza, stato di arrivo]. */
    private const DECISIONS = ['accetta' => ['pending', 'confirmed'], 'rifiuta' => ['pending', 'rejected'], 'annulla' => ['confirmed', 'cancelled']];

    /**
     * La prenotazione di un link per chi gestisce. Il gettone vale solo per quella, finché è da approvare
     * o confermata, non è passata e chi l'ha ricevuto è ancora fra gli indirizzi abilitati.
     *
     * @return array{state: string, booking?: array, by?: string} state: open | done | expired | invalid
     */
    private function reviewed(array $req): array
    {
        $t = $req['body']['t'] ?? null;
        if (!is_string($t) || preg_match('/^[A-Za-z0-9_-]{32}$/', $t) !== 1) return ['state' => 'invalid'];
        $found = $this->store->byReviewHash(hash('sha256', $t));
        $config = $this->store->config();
        if (!$found || !in_array($found[1], Mailer::reviewers($config), true)) return ['state' => 'invalid'];
        [$b, $by] = $found;
        $now = new \DateTimeImmutable('now', $this->store->timezone($config['settings']));
        $old = $b['status'] === 'pending' && $b['created_at'] < $now->modify('-' . Store::REVIEW_DAYS . ' days')->format('Y-m-d H:i');
        $state = !in_array($b['status'], ['pending', 'confirmed'], true) ? 'done' : ($old || "{$b['date']} {$b['time']}" < $now->format('Y-m-d H:i') ? 'expired' : 'open');
        return ['state' => $state, 'booking' => $b, 'by' => $by];
    }

    private function reviewReasons(array $b): array
    {
        $reasons = $this->store->config()['reasons'];
        return $reasons[$b['lang']] ?? $reasons[Texts::lang($b['lang'])] ?? [];
    }

    /** Quando non c'è più niente da decidere: nessun dato del cliente, solo il perché. */
    private static function reviewClosed(array $r): array
    {
        return match ($r['state']) {
            'done' => self::json(409, ['error' => match ($r['booking']['status']) {
                'rejected' => 'Questa richiesta è già stata rifiutata.',
                'cancelled' => 'Questa prenotazione è già stata annullata.',
                'pending' => 'Questa richiesta è ancora da approvare.',
                'confirmed' => 'Questa richiesta è già stata accettata.',
                default => 'Questa prenotazione è già passata.',
            }]),
            'expired' => self::json(410, ['error' => 'Il link è scaduto: la prenotazione si gestisce dal pannello.']),
            default => self::json(404, ['error' => 'Il link non è valido. Riaprilo dall\'email.']),
        };
    }

    /** Il riepilogo per chi decide. È una lettura: aprire il link non cambia niente. */
    public function review(array $req): array
    {
        $r = $this->reviewed($req);
        if ($r['state'] !== 'open') return self::reviewClosed($r);
        $b = $r['booking'];
        return self::json(200, [
            'status' => $b['status'], 'name' => trim($b['first_name'] . ' ' . $b['last_name']), 'people' => (int) $b['people'], 'notes' => (string) $b['notes'],
            'when' => Texts::date($b['date'], 'it') . ', ' . $b['time'], 'reasons' => $this->reviewReasons($b),
        ]);
    }

    public function decide(array $req): array
    {
        [$from, $to] = self::DECISIONS[(string) ($req['body']['decisione'] ?? '')] ?? [null, null];
        if ($to === null) return self::json(400, ['error' => 'Decisione non valida.']);
        $config = $this->store->config();
        $tz = $this->store->timezone($config['settings']);
        $reason = (string) ($req['body']['motivo'] ?? '');
        // Sotto il lock: se due persone decidono insieme vale la prima
        $r = $this->store->bookings()->atomic(function () use ($req, $from, $to, $reason, $tz): array {
            $r = $this->reviewed($req);
            if ($r['state'] !== 'open') return $r;
            $b = $r['booking'];
            if ($b['status'] !== $from) return ['state' => 'done'] + $r;
            $b['status'] = $to;
            // Solo i motivi dell'elenco: da qui non si scrive testo libero al cliente
            $b['reason'] = $to !== 'confirmed' && in_array($reason, $this->reviewReasons($b), true) ? $reason : '';
            Store::log($b, ['confirmed' => 'Accettata', 'rejected' => 'Rifiutata', 'cancelled' => 'Annullata'][$to] . " dall'email" . ($b['reason'] !== '' ? ": {$b['reason']}" : ''), $r['by'], $tz);
            return ['booking' => $this->store->saveBooking($b)] + $r;
        });
        if ($r['state'] !== 'open') return self::reviewClosed($r);
        $b = $r['booking'];
        $sent = $this->mailer->sendBooking($to === 'confirmed' ? 'confirm' : $to, $b, $config, $b['reason']);
        $this->store->saveBooking($b);
        return self::json(200, ['message' => ['confirmed' => 'Prenotazione accettata.', 'rejected' => 'Richiesta rifiutata.', 'cancelled' => 'Prenotazione annullata.'][$to]
            . ($sent ? ' Abbiamo scritto al cliente.' : ' L\'email al cliente non è partita: avvisalo tu.')]);
    }

    // --- blocchi -------------------------------------------------------------------

    /** I valori dei blocchi: quelli del modulo, le etichette (ui_*) e gli indirizzi degli endpoint. */
    public function blockValues(array $page, array $attrs): array
    {
        $lang = (string) ($page['lang'] ?? $this->kris->language());
        $cfg = $this->configData($lang);
        $values = [
            'lang' => $lang, 'min_persone' => (string) $cfg['min_people'], 'max_persone' => (string) $cfg['max_people'],
            'note_attive' => $cfg['notes'] ? '1' : '', 'etichetta_condizioni' => $cfg['terms_label'], 'condizioni' => $cfg['terms_html'],
            'privacy_url' => $cfg['privacy_url'], 'telefono_attivita' => $cfg['business_phone'], 'form_token' => $cfg['form_token'],
            'endpoint' => $this->kris->url('endpoint:prenota'), 'script' => $this->kris->url('booking.js'), 'stile' => $this->kris->url('booking.css'),
            'con_stile' => ($attrs['style'] ?? $attrs['data-style'] ?? '') === 'none' ? '' : '1',
            'config_json' => (string) json_encode(['endpoints' => array_combine(
                ['config', 'giorni', 'slot', 'prenota', 'dettaglio', 'annulla'],
                array_map(fn($e) => $this->kris->url('endpoint:' . $e), ['config', 'giorni', 'slot', 'prenota', 'dettaglio', 'annulla'])
            ), 'lang' => $lang], JSON_UNESCAPED_SLASHES),
        ];
        foreach ($cfg['ui'] as $k => $v) if (is_string($v)) $values['ui_' . $k] = $v;
        return $values;
    }
}
