<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

use Kris\Plugin\Context;
use Kris\Plugin\PluginException;

/**
 * Le azioni del pannello (agganci editor:<azione>): sessione e CSRF li controlla
 * l'editor. Una PluginException arriva al pannello come messaggio da mostrare.
 */
final class Admin
{
    public function __construct(private Context $kris, private Store $store, private Mailer $mailer)
    {
    }

    /** @return array<string, callable> nome dell'azione => funzione */
    public function actions(): array
    {
        return [
            'bookings-day' => $this->day(...), 'bookings-month' => $this->month(...), 'bookings-pending' => $this->pending(...),
            'bookings-get' => $this->get(...), 'bookings-update' => $this->update(...), 'bookings-create' => $this->create(...),
            'bookings-status' => $this->status(...), 'bookings-cancel-many' => $this->cancelMany(...), 'bookings-resend' => $this->resend(...),
            'bookings-export' => $this->export(...),
            'availability-get' => $this->availability(...), 'availability-update' => $this->availabilityUpdate(...),
            'day-get' => $this->dayGet(...), 'day-toggle' => $this->dayToggle(...), 'day-close' => $this->dayClose(...), 'day-reopen' => $this->dayReopen(...),
            'closures-list' => $this->closures(...), 'closures-save' => $this->closureSave(...), 'closures-delete' => $this->closureDelete(...),
            'emails-get' => $this->emails(...), 'emails-save' => $this->emailSave(...), 'emails-reset' => $this->emailReset(...),
            'emails-preview' => $this->emailPreview(...), 'emails-test' => $this->emailTest(...),
            'settings-get' => $this->settings(...), 'settings-save' => $this->settingsSave(...),
        ];
    }

    // --- utilità -------------------------------------------------------------

    private static function arg(array $req, string $key, mixed $default = null): mixed
    {
        return $req['body'][$key] ?? $req['query'][$key] ?? $default;
    }

    private function date(array $req, string $key = 'date'): string
    {
        $d = (string) self::arg($req, $key, '');
        if (!Store::isDate($d)) throw new PluginException('La data non è valida.');
        return $d;
    }

    private function mustPost(array $req): void
    {
        if (($req['method'] ?? 'GET') !== 'POST') throw new PluginException('Serve un POST.');
    }

    private function tz(): \DateTimeZone
    {
        return $this->store->timezone();
    }

    /** Una prenotazione come la vede il pannello. */
    private function view(array $b): array
    {
        $emails = is_array($b['emails'] ?? null) ? $b['emails'] : [];
        $last = $emails ? $emails[count($emails) - 1] : null;
        return [
            'id' => $b['id'], 'date' => $b['date'], 'time' => $b['time'], 'people' => (int) $b['people'],
            'first_name' => (string) ($b['first_name'] ?? ''), 'last_name' => (string) ($b['last_name'] ?? ''),
            'name' => trim(($b['first_name'] ?? '') . ' ' . ($b['last_name'] ?? '')) ?: 'Prenotazione anonimizzata',
            'phone' => (string) ($b['phone'] ?? ''), 'email' => (string) ($b['email'] ?? ''), 'notes' => (string) ($b['notes'] ?? ''),
            'internal_notes' => (string) ($b['internal_notes'] ?? ''), 'status' => (string) $b['status'], 'code' => (string) ($b['code'] ?? ''),
            'source' => (string) ($b['source'] ?? 'site'), 'lang' => (string) ($b['lang'] ?? 'it'), 'reason' => (string) ($b['reason'] ?? ''),
            'terms_version' => (int) ($b['terms_version'] ?? 0), 'created_at' => (string) ($b['created_at'] ?? ''),
            'history' => is_array($b['history'] ?? null) ? $b['history'] : [], 'emails' => $emails,
            'email_failed' => $last !== null && ($last['ok'] ?? true) === false, 'anonymized' => ($b['anonymized'] ?? false) === true,
        ];
    }

    private static function sortByTime(array $list): array
    {
        usort($list, fn($a, $b) => strcmp($a['date'] . $a['time'], $b['date'] . $b['time']) ?: $a['id'] <=> $b['id']);
        return $list;
    }

    /** Le prenotazioni attive di una data (e, se dati, solo di quegli orari) per gli avvisi. */
    private function affected(string $from, ?string $to = null, ?array $times = null): array
    {
        $out = [];
        foreach ($this->store->allBookings($from, $to ?? $from) as $b) {
            if (!in_array($b['status'], ['pending', 'confirmed'], true)) continue;
            if ($times !== null && !in_array($b['time'], $times, true)) continue;
            $out[] = ['id' => $b['id'], 'date' => $b['date'], 'time' => $b['time'], 'people' => (int) $b['people'],
                'name' => trim($b['first_name'] . ' ' . $b['last_name']), 'when' => Texts::date($b['date'], 'it', false) . ', ' . $b['time']];
        }
        return self::sortByTime($out);
    }

    // --- prenotazioni ----------------------------------------------------------------

    public function day(array $req): array
    {
        $this->store->cleanup();
        $this->rememberSiteUrl();
        $all = $this->store->allBookings();
        $calendar = Calendar::fromStore($this->store, $all);
        $date = Store::isDate((string) self::arg($req, 'date', '')) ? (string) self::arg($req, 'date') : $calendar->today();
        $rows = self::sortByTime(array_map($this->view(...), array_values(array_filter($all, fn($b) => $b['date'] === $date))));
        $live = array_filter($rows, fn($r) => !in_array($r['status'], ['cancelled', 'rejected'], true));
        $pending = $this->pendingList($all, $calendar);
        $day = $calendar->day($date);
        return [
            'date' => $date, 'today' => $calendar->today(), 'label' => Texts::date($date, 'it', false),
            'rows' => $rows, 'count' => count($live), 'people' => array_sum(array_column($live, 'people')),
            'pending' => ['count' => count($pending), 'first' => $pending ? $pending[0]['when'] : ''],
            'day' => ['open' => $day['open'], 'reason' => $day['reason'], 'message' => $day['message']],
        ];
    }

    /** L'indirizzo del sito per i link di approvazione: si prende solo da qui, dove c'è la sessione di un admin. */
    private function rememberSiteUrl(): void
    {
        $s = $this->store->config()['settings'];
        $url = $this->kris->siteUrl();
        if ($s['notify_decide'] === true && $s['site_url'] !== $url) $this->store->saveConfig(['settings' => ['site_url' => $url] + $s]);
    }

    private function pendingList(array $all, Calendar $calendar): array
    {
        $out = [];
        foreach ($all as $b) {
            if ($b['status'] !== 'pending' || $b['date'] < $calendar->today()) continue;
            $v = $this->view($b);
            $v['when'] = ($b['date'] === $calendar->today() ? 'oggi, ' : '') . Texts::date($b['date'], 'it', false) . ', ' . $b['time'];
            $out[] = $v;
        }
        return self::sortByTime($out);
    }

    public function pending(array $req): array
    {
        $all = $this->store->allBookings();
        $config = $this->store->config();
        $list = $this->pendingList($all, Calendar::fromStore($this->store, $all));
        foreach ($list as &$r) $r['reasons'] = $config['reasons'][$r['lang']] ?? $config['reasons'][Texts::lang($r['lang'])] ?? $config['reasons']['it'];
        return ['rows' => $list];
    }

    public function month(array $req): array
    {
        $ym = (string) self::arg($req, 'month', '');
        $calendar = Calendar::fromStore($this->store);
        if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $ym) !== 1) $ym = substr($calendar->today(), 0, 7);
        $bookings = $this->store->allBookings($ym . '-01', $ym . '-31');
        $count = [];
        foreach ($bookings as $b) if (!in_array($b['status'], ['cancelled', 'rejected'], true)) $count[$b['date']] = ($count[$b['date']] ?? 0) + 1;
        $days = [];
        $start = new \DateTimeImmutable($ym . '-01', $this->tz());
        for ($d = $start; $d->format('Y-m') === $ym; $d = $d->modify('+1 day')) {
            $ds = $d->format('Y-m-d');
            $day = $calendar->day($ds);
            $days[] = ['date' => $ds, 'day' => (int) $d->format('j'), 'weekday' => (int) $d->format('N'), 'count' => $count[$ds] ?? 0,
                'reason' => $day['reason'], 'label' => $day['reason'] === 'closure' ? ($day['closure']['note'] ?: ($day['message'] ?: 'Chiuso'))
                    : ($day['reason'] === 'manual' ? 'Chiuso' : ($day['reason'] === 'rest' ? 'Riposo' : '')),
                'past' => $ds < $calendar->today(), 'has_off' => (bool) array_filter(array_merge(...array_map(fn($b) => $b['slots'], $day['bands']) ?: [[]]), fn($s) => $s['off'])];
        }
        return ['month' => $ym, 'today' => $calendar->today(), 'days' => $days, 'total' => array_sum($count)];
    }

    public function get(array $req): array
    {
        $b = $this->store->booking((int) self::arg($req, 'id', -1));
        if (!$b) throw new PluginException('Questa prenotazione non c\'è più.');
        $config = $this->store->config();
        return $this->view($b) + ['reasons' => $config['reasons'][Texts::lang($b['lang'] ?? 'it')] ?? []];
    }

    /** Il controllo comune di persone, data e ora; dal pannello si può superare la capienza. */
    private function slotInput(array $req, ?array $current = null): array
    {
        $people = (int) self::arg($req, 'people', $current['people'] ?? 0);
        if ($people < 1 || $people > 500) throw new PluginException('Scrivi un numero di persone valido.');
        $date = (string) self::arg($req, 'date', $current['date'] ?? '');
        $time = (string) self::arg($req, 'time', $current['time'] ?? '');
        if (!Store::isDate($date) || !Store::isTime($time)) throw new PluginException('Scegli data e ora.');
        return [$people, $date, $time];
    }

    private function capacityWarning(string $date, string $time, ?int $excludeId = null): string
    {
        $all = array_filter($this->store->allBookings($date, $date), fn($b) => $b['id'] !== $excludeId);
        $calendar = Calendar::fromStore($this->store, $all);
        return $calendar->overbooked($date, $time);
    }

    public function update(array $req): array
    {
        $this->mustPost($req);
        $config = $this->store->config();
        $id = (int) self::arg($req, 'id', -1);
        $b = $this->store->booking($id);
        if (!$b) throw new PluginException('Questa prenotazione non c\'è più.');
        [$people, $date, $time] = $this->slotInput($req, $b);
        $changed = $people !== (int) $b['people'] || $date !== $b['date'] || $time !== $b['time'];
        if ($changed && !in_array($b['status'], ['pending', 'confirmed'], true)) throw new PluginException('Si cambiano solo le prenotazioni confermate o da approvare.');
        $before = Texts::date($b['date'], 'it', false) . ' ' . $b['time'] . ', ' . $b['people'] . ' persone';
        $b['people'] = $people;
        $b['date'] = $date;
        $b['time'] = $time;
        if (self::arg($req, 'internal_notes') !== null) $b['internal_notes'] = mb_substr((string) self::arg($req, 'internal_notes'), 0, 2000);
        $by = (string) ($req['user'] ?? '');
        if ($changed) Store::log($b, "Modificata: era {$before}", $by, $this->tz());
        $sent = null;
        if ($changed && $b['status'] === 'confirmed') $sent = $this->mailer->sendBooking('confirm', $b, $config, '', $by);
        $b = $this->store->saveBooking($b);
        return ['booking' => $this->view($b), 'email' => $sent, 'warning' => $changed ? $this->capacityWarning($date, $time) : ''];
    }

    public function create(array $req): array
    {
        $this->mustPost($req);
        $config = $this->store->config();
        [$people, $date, $time] = $this->slotInput($req);
        $str = fn(string $k, int $max) => mb_substr(trim((string) self::arg($req, $k, '')), 0, $max);
        $b = ['date' => $date, 'time' => $time, 'people' => $people, 'first_name' => $str('first_name', 60), 'last_name' => $str('last_name', 60),
            'phone' => $str('phone', 30), 'email' => mb_strtolower($str('email', 120)), 'notes' => $str('notes', 500)];
        if ($b['first_name'] === '' && $b['last_name'] === '') throw new PluginException('Scrivi almeno il nome.');
        if ($b['email'] !== '' && !Mailer::validEmail($b['email'])) throw new PluginException('L\'email non è valida.');
        $tz = $this->tz();
        $by = (string) ($req['user'] ?? '');
        $b = $this->store->bookings()->atomic(function () use ($b, $config, $tz, $by): array {
            $b += ['internal_notes' => '', 'lang' => $this->kris->languages()[0] ?? 'it', 'source' => 'panel', 'status' => 'confirmed',
                'code' => $this->store->newCode($this->store->allBookings()), 'token_hash' => '', 'terms_version' => 0, 'reason' => '',
                'created_at' => (new \DateTimeImmutable('now', $tz))->format('Y-m-d H:i'), 'history' => [], 'emails' => [], 'anonymized' => false];
            Store::log($b, 'Creata dal pannello', $by, $tz);
            return $this->store->saveBooking($b);
        });
        $sent = null;
        if (filter_var(self::arg($req, 'send_email', true), FILTER_VALIDATE_BOOLEAN) && $b['email'] !== '') {
            $sent = $this->mailer->sendBooking('confirm', $b, $config, '', $by);
            $b = $this->store->saveBooking($b);
        }
        return ['booking' => $this->view($b), 'email' => $sent, 'warning' => $this->capacityWarning($date, $time)];
    }

    private const MOVES = [
        'confirmed' => ['pending', 'arrived', 'noshow'],
        'rejected' => ['pending'],
        'cancelled' => ['pending', 'confirmed', 'arrived'],
        'arrived' => ['confirmed'],
        'noshow' => ['confirmed'],
    ];

    /** Cambia lo stato di una prenotazione e, dove serve, scrive al cliente. */
    private function setStatus(array $b, string $to, string $reason, bool $sendEmail, string $by, array $config): array
    {
        if (!in_array($b['status'], self::MOVES[$to] ?? [], true) && !($to === 'confirmed' && in_array($b['status'], ['arrived', 'noshow'], true))) {
            throw new PluginException('Questa prenotazione non può passare a questo stato.');
        }
        $from = $b['status'];
        $b['status'] = $to;
        $b['reason'] = in_array($to, ['rejected', 'cancelled'], true) ? mb_substr(trim($reason), 0, 300) : (string) ($b['reason'] ?? '');
        $labels = ['confirmed' => $from === 'pending' ? 'Accettata' : 'Tornata confermata', 'rejected' => 'Rifiutata', 'cancelled' => 'Annullata dal pannello',
            'arrived' => 'Segnata come arrivati', 'noshow' => 'Segnata come non presentati'];
        Store::log($b, $labels[$to] . ($b['reason'] !== '' && in_array($to, ['rejected', 'cancelled'], true) ? ": {$b['reason']}" : ''), $by, $this->tz());
        $sent = null;
        $email = match (true) { $to === 'confirmed' && $from === 'pending' => 'confirm', $to === 'rejected' => 'rejected', $to === 'cancelled' && $sendEmail => 'cancelled', default => null };
        if ($email !== null && ($b['email'] ?? '') !== '') $sent = $this->mailer->sendBooking($email, $b, $config, $b['reason'], $by);
        return [$this->store->saveBooking($b), $sent];
    }

    public function status(array $req): array
    {
        $this->mustPost($req);
        $b = $this->store->booking((int) self::arg($req, 'id', -1));
        if (!$b) throw new PluginException('Questa prenotazione non c\'è più.');
        $to = (string) self::arg($req, 'status', '');
        if (!in_array($to, Store::STATUSES, true) || $to === 'pending') throw new PluginException('Stato non valido.');
        [$b, $sent] = $this->setStatus($b, $to, (string) self::arg($req, 'reason', ''), filter_var(self::arg($req, 'send_email', true), FILTER_VALIDATE_BOOLEAN),
            (string) ($req['user'] ?? ''), $this->store->config());
        return ['booking' => $this->view($b), 'email' => $sent];
    }

    public function cancelMany(array $req): array
    {
        $this->mustPost($req);
        $ids = array_map('intval', (array) self::arg($req, 'ids', []));
        $config = $this->store->config();
        $reason = (string) self::arg($req, 'reason', '');
        $send = filter_var(self::arg($req, 'send_email', true), FILTER_VALIDATE_BOOLEAN);
        $done = 0;
        $failed = 0;
        foreach ($ids as $id) {
            $b = $this->store->booking($id);
            if (!$b || !in_array($b['status'], ['pending', 'confirmed'], true)) continue;
            [, $sent] = $this->setStatus($b, 'cancelled', $reason, $send, (string) ($req['user'] ?? ''), $config);
            $done++;
            if ($sent === false) $failed++;
        }
        return ['cancelled' => $done, 'failed' => $failed];
    }

    public function resend(array $req): array
    {
        $this->mustPost($req);
        $b = $this->store->booking((int) self::arg($req, 'id', -1));
        if (!$b) throw new PluginException('Questa prenotazione non c\'è più.');
        $emails = is_array($b['emails'] ?? null) ? $b['emails'] : [];
        $type = $emails ? (string) $emails[count($emails) - 1]['type'] : 'confirm';
        $sent = $this->mailer->sendBooking($type, $b, $this->store->config(), (string) ($b['reason'] ?? ''), (string) ($req['user'] ?? ''));
        $b = $this->store->saveBooking($b);
        return ['booking' => $this->view($b), 'email' => $sent];
    }

    public function export(array $req): array
    {
        $from = $this->date($req, 'from');
        $to = $this->date($req, 'to');
        $onlyActive = self::arg($req, 'status', 'all') === 'active';
        $rows = [['Data', 'Ora', 'Persone', 'Nome', 'Cognome', 'Telefono', 'Email', 'Note', 'Stato', 'Codice', 'Origine', 'Creata']];
        $labels = ['pending' => 'Da approvare', 'confirmed' => 'Confermata', 'rejected' => 'Rifiutata', 'cancelled' => 'Annullata', 'arrived' => 'Arrivati', 'noshow' => 'Non presentati'];
        $list = self::sortByTime($this->store->allBookings($from, $to));
        foreach ($list as $b) {
            if ($onlyActive && !in_array($b['status'], ['confirmed', 'arrived'], true)) continue;
            $rows[] = [$b['date'], $b['time'], (string) $b['people'], $b['first_name'], $b['last_name'], $b['phone'], $b['email'], $b['notes'],
                $labels[$b['status']] ?? $b['status'], $b['code'], ($b['source'] ?? '') === 'panel' ? 'Pannello' : 'Sito', $b['created_at'] ?? ''];
        }
        $csv = '';
        foreach ($rows as $r) {
            // Niente formule nei fogli di calcolo: un valore che inizia con = + - @ diventa testo
            $csv .= implode(';', array_map(fn($v) => '"' . str_replace('"', '""', preg_match('/^[=+\-@]/', (string) $v) ? "'" . $v : (string) $v) . '"', $r)) . "\r\n";
        }
        return ['filename' => "prenotazioni-{$from}-{$to}.csv", 'count' => count($rows) - 1, 'csv' => "\u{FEFF}" . $csv];
    }

    // --- disponibilità ------------------------------------------------------------------

    public function availability(array $req): array
    {
        $config = $this->store->config();
        return ['rules' => $config['rules'], 'closures' => $this->closureViews()];
    }

    public function availabilityUpdate(array $req): array
    {
        $this->mustPost($req);
        $rules = $this->store->config()['rules'];
        $in = (array) self::arg($req, 'rules', []);
        $int = function (string $k, int $min, int $max) use (&$rules, $in): void {
            if (!array_key_exists($k, $in)) return;
            $v = filter_var($in[$k], FILTER_VALIDATE_INT);
            if ($v === false || $v < $min || $v > $max) throw new PluginException("Il valore non è valido (da {$min} a {$max}).");
            $rules[$k] = $v;
        };
        $int('turn_capacity', 0, 5000);
        $int('capacity', 0, 1000);
        $int('min_people', 1, 100);
        $int('max_people', 1, 500);
        $int('notice_hours', 0, 720);
        $int('horizon_days', 1, 730);
        $int('cancel_hours', 0, 720);
        if (array_key_exists('cadence', $in)) {
            if (!in_array((int) $in['cadence'], [30, 60], true)) throw new PluginException('La cadenza è ogni 30 o ogni 60 minuti.');
            $rules['cadence'] = (int) $in['cadence'];
        }
        if ($rules['min_people'] > $rules['max_people']) throw new PluginException('Il minimo di persone supera il massimo.');
        if (isset($in['week']) && is_array($in['week'])) {
            foreach ($in['week'] as $day => $bands) {
                if (!in_array((string) $day, ['1', '2', '3', '4', '5', '6', '7'], true) || !is_array($bands)) continue;
                $clean = [];
                foreach ($bands as $band) {
                    $f = (string) ($band[0] ?? '');
                    $t = (string) ($band[1] ?? '');
                    if (!Store::isTime($f) || !Store::isTime($t)) throw new PluginException('Scrivi gli orari come 19:30.');
                    if ($t < $f) throw new PluginException("L'ultimo arrivo ({$t}) viene prima del primo ({$f}).");
                    // Posti di questo turno; vuoto: quelli della regola «Posti per turno»
                    $seats = filter_var(($band[2] ?? '') === '' ? 0 : $band[2], FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 5000]]);
                    if ($seats === false) throw new PluginException('Scrivi un numero di posti valido.');
                    $clean[] = $seats > 0 ? [$f, $t, $seats] : [$f, $t];
                }
                usort($clean, fn($a, $b) => strcmp($a[0], $b[0]));
                foreach ($clean as $i => $band) {
                    if ($i > 0 && $band[0] <= $clean[$i - 1][1]) throw new PluginException("Due turni si sovrappongono alle {$band[0]}: il secondo deve iniziare dopo l'ultimo arrivo del primo.");
                }
                $rules['week'][(string) $day] = array_slice($clean, 0, 6);
            }
        }
        $this->store->saveConfig(['rules' => $rules]);
        return ['rules' => $rules];
    }

    /** Il giorno per la scheda Disponibilità, con il mese per il mini calendario. */
    public function dayGet(array $req): array
    {
        $date = $this->date($req);
        $calendar = Calendar::fromStore($this->store);
        $day = $calendar->day($date);
        $month = $this->month(['query' => ['month' => substr($date, 0, 7)]]);
        return ['day' => $day + ['label' => Texts::date($date, 'it'), 'affected_off' => $this->affected($date, null, $this->offTimes($day))],
            'month' => $month['days'], 'booked' => $calendar->bookedOn($date)];
    }

    private function offTimes(array $day): array
    {
        $off = [];
        foreach ($day['bands'] as $band) foreach ($band['slots'] as $s) if ($s['off']) $off[] = $s['time'];
        return $off;
    }

    public function dayToggle(array $req): array
    {
        $this->mustPost($req);
        $date = $this->date($req);
        $time = (string) self::arg($req, 'time', '');
        if (!Store::isTime($time)) throw new PluginException('Orario non valido.');
        $ex = $this->store->exceptions()[$date] ?? ['off' => [], 'closed' => false, 'message' => ''];
        $off = in_array($time, $ex['off'], true) ? array_values(array_diff($ex['off'], [$time])) : [...$ex['off'], $time];
        $this->store->saveException($date, $off, $ex['closed'], $ex['message']);
        return $this->dayGet(['query' => ['date' => $date]]);
    }

    public function dayClose(array $req): array
    {
        $this->mustPost($req);
        $date = $this->date($req);
        $ex = $this->store->exceptions()[$date] ?? ['off' => [], 'closed' => false, 'message' => ''];
        $this->store->saveException($date, $ex['off'], true, (string) self::arg($req, 'message', ''));
        $cancelled = 0;
        if (filter_var(self::arg($req, 'cancel', false), FILTER_VALIDATE_BOOLEAN)) {
            $ids = array_column($this->affected($date), 'id');
            $cancelled = $this->cancelMany(['method' => 'POST', 'body' => ['ids' => $ids, 'reason' => (string) self::arg($req, 'reason', ''), 'send_email' => true], 'user' => $req['user'] ?? ''])['cancelled'];
        }
        return $this->dayGet(['query' => ['date' => $date]]) + ['cancelled' => $cancelled];
    }

    public function dayReopen(array $req): array
    {
        $this->mustPost($req);
        $date = $this->date($req);
        $ex = $this->store->exceptions()[$date] ?? ['off' => [], 'closed' => false, 'message' => ''];
        $this->store->saveException($date, $ex['off'], false, '');
        return $this->dayGet(['query' => ['date' => $date]]);
    }

    // --- chiusure -------------------------------------------------------------------------

    private function closureViews(): array
    {
        $out = [];
        foreach ($this->store->closures() as $c) {
            $label = $c['from'] === $c['to'] ? Texts::date($c['from'], 'it', false) : Texts::date($c['from'], 'it', false) . ' – ' . Texts::date($c['to'], 'it', false);
            $out[] = $c + ['label' => $label, 'affected' => $this->affected($c['from'], $c['to'])];
        }
        return $out;
    }

    public function closures(array $req): array
    {
        return ['closures' => $this->closureViews()];
    }

    public function closureSave(array $req): array
    {
        $this->mustPost($req);
        $from = $this->date($req, 'from');
        $to = (string) self::arg($req, 'to', '');
        if ($to === '') $to = $from;
        if (!Store::isDate($to)) throw new PluginException('La data di fine non è valida.');
        if ($to < $from) throw new PluginException('La fine viene prima dell\'inizio.');
        $id = self::arg($req, 'id');
        $values = ['from' => $from, 'to' => $to, 'note' => mb_substr(trim((string) self::arg($req, 'note', '')), 0, 120), 'message' => mb_substr(trim((string) self::arg($req, 'message', '')), 0, 200)];
        $saved = $this->store->items(Store::T_CLOSURES)->save(['id' => $id === null || $id === '' ? null : (int) $id, 'values' => $values]);
        $view = null;
        foreach ($this->closureViews() as $c) if ($c['id'] === $saved['id']) $view = $c;
        return ['closure' => $view, 'closures' => $this->closureViews()];
    }

    public function closureDelete(array $req): array
    {
        $this->mustPost($req);
        $this->store->items(Store::T_CLOSURES)->delete((int) self::arg($req, 'id', -1));
        return ['closures' => $this->closureViews()];
    }

    // --- email --------------------------------------------------------------------------------

    private function emailLangs(): array
    {
        return array_values(array_unique(array_map(fn($l) => $l === 'it' ? 'it' : 'en', $this->kris->languages() ?: ['it'])));
    }

    public function emails(array $req): array
    {
        $config = $this->store->config();
        $out = [];
        foreach (Texts::EMAILS as $type) {
            foreach ($type === 'admin' ? ['it'] : ['it', 'en'] as $lang) $out[$type][$lang] = Mailer::template($config, $type, $lang);
        }
        return ['templates' => $out, 'languages' => $this->emailLangs(), 'placeholders' => $this->sample($config), 'notify_email' => (string) $config['settings']['notify_email'],
            'sender' => ['name' => (string) ($config['settings']['sender_name'] ?: $config['settings']['business_name']), 'email' => (string) $config['settings']['sender_email']]];
    }

    private function checkTemplate(array $req): array
    {
        $type = (string) self::arg($req, 'type', '');
        $lang = (string) self::arg($req, 'lang', 'it');
        if (!in_array($type, Texts::EMAILS, true)) throw new PluginException('Modello sconosciuto.');
        if (!in_array($lang, ['it', 'en'], true) || ($type === 'admin' && $lang !== 'it')) throw new PluginException('Lingua non valida per questo modello.');
        return [$type, $lang];
    }

    public function emailSave(array $req): array
    {
        $this->mustPost($req);
        [$type, $lang] = $this->checkTemplate($req);
        $subject = trim((string) self::arg($req, 'subject', ''));
        $body = (string) self::arg($req, 'body', '');
        if ($subject === '' || trim(strip_tags($body)) === '') throw new PluginException('Oggetto e testo non possono essere vuoti.');
        $emails = $this->store->config()['emails'];
        $emails[$type][$lang] = ['subject' => mb_substr($subject, 0, 200), 'body' => mb_substr($body, 0, 20000)];
        $this->store->saveConfig(['emails' => $emails]);
        return $this->emails($req);
    }

    public function emailReset(array $req): array
    {
        $this->mustPost($req);
        [$type, $lang] = $this->checkTemplate($req);
        $emails = $this->store->config()['emails'];
        unset($emails[$type][$lang]);
        $this->store->saveConfig(['emails' => $emails]);
        return $this->emails($req);
    }

    /** La prenotazione di esempio per anteprima e prova. */
    private function sampleBooking(): array
    {
        $date = (new \DateTimeImmutable('now', $this->tz()))->modify('+3 days')->format('Y-m-d');
        return ['date' => $date, 'time' => '20:30', 'people' => 4, 'first_name' => 'Giulia', 'last_name' => 'Esposito', 'phone' => '333 412 8890',
            'email' => 'giulia@example.it', 'notes' => 'Seggiolone', 'code' => 'K7F-329', 'lang' => 'it'];
    }

    private function sample(array $config): array
    {
        $values = $this->mailer->values($this->sampleBooking(), $config, 'siamo al completo in quell\'orario', 'esempio');
        $values['link_gestione'] = $values['link_gestione'] ?: $this->kris->siteUrl() . '/…?t=…';
        return $values;
    }

    private function renderFor(array $req): array
    {
        [$type, $lang] = $this->checkTemplate($req);
        $config = $this->store->config();
        $tpl = Mailer::template($config, $type, $lang);
        if (self::arg($req, 'subject') !== null) $tpl['subject'] = (string) self::arg($req, 'subject');
        if (self::arg($req, 'body') !== null) $tpl['body'] = (string) self::arg($req, 'body');
        $b = $this->sampleBooking();
        $b['lang'] = $lang;
        $values = $this->mailer->values($b, $config, $type === 'rejected' || $type === 'cancelled' ? ($lang === 'it' ? 'siamo al completo in quell\'orario' : 'we are fully booked at that time') : '', 'esempio');
        return [$this->mailer->render($tpl, $values), $config];
    }

    public function emailPreview(array $req): array
    {
        [$mail, $config] = $this->renderFor($req);
        return $mail + ['from' => trim(($config['settings']['sender_name'] ?: $config['settings']['business_name']) . ' <' . ($config['settings']['sender_email'] ?: 'noreply@…') . '>')];
    }

    public function emailTest(array $req): array
    {
        $this->mustPost($req);
        $to = trim((string) self::arg($req, 'to', ''));
        if (!Mailer::validEmail($to)) throw new PluginException('Scrivi un indirizzo email valido.');
        [$mail, $config] = $this->renderFor($req);
        $mail['subject'] = '[Prova] ' . $mail['subject'];
        if (!$this->mailer->send($to, $mail, $config)) {
            throw new PluginException('L\'hosting non ha accettato l\'email (mail() di PHP ha risposto di no). Chiedi al fornitore se l\'invio di posta da PHP è attivo.');
        }
        return ['sent' => true, 'to' => $to];
    }

    // --- impostazioni -------------------------------------------------------------------------

    public function settings(array $req): array
    {
        $config = $this->store->config();
        return ['settings' => $config['settings'], 'terms' => $config['terms'], 'reasons' => $config['reasons'], 'languages' => $this->emailLangs(),
            'max_people' => (int) $config['rules']['max_people'], 'link_page' => Store::linkPage($config)];
    }

    public function settingsSave(array $req): array
    {
        $this->mustPost($req);
        $config = $this->store->config();
        $patch = [];
        if (is_array($in = self::arg($req, 'settings'))) {
            $s = $config['settings'];
            foreach (['business_name' => 120, 'business_phone' => 40, 'sender_name' => 120, 'manage_page' => 60] as $k => $max) {
                if (array_key_exists($k, $in)) $s[$k] = mb_substr(trim(str_replace(["\r", "\n"], ' ', (string) $in[$k])), 0, $max);
            }
            foreach (['sender_email', 'reply_to'] as $k) {
                if (!array_key_exists($k, $in)) continue;
                $v = trim((string) $in[$k]);
                if ($v !== '' && !Mailer::validEmail($v)) throw new PluginException("L'indirizzo {$v} non è valido.");
                $s[$k] = $v;
            }
            if (array_key_exists('notify_email', $in)) {
                $list = Mailer::addresses((string) $in['notify_email']);
                foreach ($list as $v) if (!Mailer::validEmail($v)) throw new PluginException("L'indirizzo {$v} non è valido.");
                if (count($list) > 10) throw new PluginException('Gli indirizzi per gli avvisi sono al massimo 10.');
                $s['notify_email'] = implode(', ', $list);
            }
            foreach (['notify', 'notify_decide', 'notes_field'] as $k) if (array_key_exists($k, $in)) $s[$k] = filter_var($in[$k], FILTER_VALIDATE_BOOLEAN);
            if (array_key_exists('mode', $in)) $s['mode'] = $in['mode'] === 'manual' ? 'manual' : 'auto';
            if (array_key_exists('auto_max_people', $in)) {
                $n = filter_var($in['auto_max_people'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 500]]);
                if ($n === false) throw new PluginException('Scrivi un numero di persone valido.');
                $s['auto_max_people'] = $n;
            }
            if (array_key_exists('retention_months', $in)) $s['retention_months'] = in_array((int) $in['retention_months'], [6, 12, 24], true) ? (int) $in['retention_months'] : 12;
            if (array_key_exists('timezone', $in) && in_array((string) $in['timezone'], \DateTimeZone::listIdentifiers(), true)) $s['timezone'] = (string) $in['timezone'];
            if ($s['manage_page'] !== '' && preg_match('/^[a-z0-9_-]+$/i', $s['manage_page']) !== 1) throw new PluginException('Pagina non valida.');
            if ($s['notify'] && $s['notify_email'] === '') throw new PluginException('Scrivi l\'indirizzo a cui mandare gli avvisi.');
            if ($s['notify'] && $s['notify_decide'] && Store::linkPage(['settings' => $s] + $config) === '') throw new PluginException('Per gestire dall\'email serve la pagina con il modulo: aprila una volta sul sito, poi salva di nuovo.');
            $s['site_url'] = $this->kris->siteUrl();
            $patch['settings'] = $s;
        }
        if (is_array($in = self::arg($req, 'terms'))) {
            $t = $config['terms'];
            $changed = false;
            foreach (['it', 'en'] as $lang) {
                if (!is_array($in[$lang] ?? null)) continue;
                $new = ['label' => mb_substr(trim((string) ($in[$lang]['label'] ?? '')), 0, 200), 'text' => mb_substr((string) ($in[$lang]['text'] ?? ''), 0, 20000)];
                if ($new['label'] === '') throw new PluginException('Il testo della casella non può essere vuoto.');
                if (($t[$lang] ?? null) != $new) $changed = true;
                $t[$lang] = $new;
            }
            if ($changed) $t['version'] = (int) $t['version'] + 1;
            $patch['terms'] = $t;
        }
        if (is_array($in = self::arg($req, 'reasons'))) {
            $r = $config['reasons'];
            foreach (['it', 'en'] as $lang) {
                if (!array_key_exists($lang, $in)) continue;
                $lines = is_array($in[$lang]) ? $in[$lang] : preg_split('/\R/', (string) $in[$lang]);
                $r[$lang] = array_slice(array_values(array_filter(array_map(fn($l) => mb_substr(trim((string) $l), 0, 200), $lines), fn($l) => $l !== '')), 0, 20);
            }
            $patch['reasons'] = $r;
        }
        if ($patch) $this->store->saveConfig($patch);
        return $this->settings($req);
    }
}
