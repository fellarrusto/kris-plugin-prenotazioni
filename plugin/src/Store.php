<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

use Kris\Plugin\Context;
use Kris\Plugin\Items;

/**
 * I dati del plugin: configurazione (un contenuto), chiusure, eccezioni per data,
 * prenotazioni. Tutto passa da Context::items(), quindi dall'archivio di Kris.
 */
final class Store
{
    public const T_CONFIG = 'plg_prenotazioni_config';
    public const T_CLOSURES = 'plg_prenotazioni_closures';
    public const T_EXCEPTIONS = 'plg_prenotazioni_exceptions';
    public const T_BOOKINGS = 'plg_prenotazioni_bookings';

    /** Stati che occupano posti. */
    public const ACTIVE = ['pending', 'confirmed', 'arrived'];
    /** Giorni di validità dei link per approvare dall'email (quello per annullare vale fino all'orario prenotato). */
    public const REVIEW_DAYS = 7;
    public const STATUSES = ['pending', 'confirmed', 'rejected', 'cancelled', 'arrived', 'noshow'];

    public function __construct(private Context $kris)
    {
    }

    public function items(string $type): Items
    {
        return $this->kris->items($type);
    }

    public function bookings(): Items
    {
        return $this->kris->items(self::T_BOOKINGS);
    }

    // --- configurazione ---------------------------------------------------

    /** La configurazione completa, con i valori predefiniti dove manca qualcosa. */
    public function config(): array
    {
        $v = $this->items(self::T_CONFIG)->get(0)['values'] ?? [];
        $rules = is_array($v['rules'] ?? null) ? $v['rules'] : [];
        // Regole salvate prima della 1.1.2: valeva solo il limite per orario, e resta così finché non si sceglie quello per turno
        if ($rules) $rules += ['turn_capacity' => 0];
        $rules += Texts::defaultRules();
        $settings = (is_array($v['settings'] ?? null) ? $v['settings'] : []) + Texts::defaultSettings();
        $terms = is_array($v['terms'] ?? null) ? $v['terms'] : [];
        $terms += Texts::defaultTerms();
        $reasons = (is_array($v['reasons'] ?? null) ? $v['reasons'] : []) + Texts::defaultReasons();
        return [
            'rules' => $rules,
            'settings' => $settings,
            'terms' => $terms,
            'emails' => is_array($v['emails'] ?? null) ? $v['emails'] : [],
            'reasons' => $reasons,
            'maintenance' => is_array($v['maintenance'] ?? null) ? $v['maintenance'] : [],
        ];
    }

    /** Sostituisce le chiavi date della configurazione (rules, settings, terms, emails, reasons, maintenance). */
    public function saveConfig(array $patch): array
    {
        $items = $this->items(self::T_CONFIG);
        return $items->atomic(function (Items $items) use ($patch): array {
            $item = $items->get(0) ?? ['id' => 0, 'values' => []];
            foreach ($patch as $k => $v) $item['values'][$k] = $v;
            $items->save(['id' => 0, 'values' => $item['values']]);
            return $this->config();
        });
    }

    /**
     * La pagina dei link nelle email: quella scelta nelle impostazioni, altrimenti quella con il
     * modulo (l'ultima visitata); vuota se il modulo non è ancora stato aperto in nessuna pagina.
     */
    public static function linkPage(array $config): string
    {
        $page = (string) $config['settings']['manage_page'];
        $forms = (array) ($config['maintenance']['forms'] ?? []);
        arsort($forms);
        return $page !== '' ? $page : (string) (array_key_first($forms) ?? '');
    }

    /** Ricorda in quale pagina sta il modulo: al massimo una scrittura al giorno per pagina. */
    public function rememberForm(array $page): void
    {
        $name = (string) ($page['page'] ?? '');
        if ((int) ($page['status'] ?? 200) !== 200 || preg_match('/^[a-z0-9_-]+$/i', $name) !== 1) return;
        $today = date('Y-m-d');
        $maintenance = $this->config()['maintenance'];
        $forms = (array) ($maintenance['forms'] ?? []);
        if (($forms[$name] ?? '') === $today) return;
        $forms[$name] = $today;
        arsort($forms);
        try {
            $this->saveConfig(['maintenance' => ['forms' => array_slice($forms, 0, 10, true)] + $maintenance]);
        } catch (\Throwable) {
            // Il modulo si mostra comunque
        }
    }

    /** Lo stato di una nuova prenotazione dal sito: da approvare, o confermata subito. */
    public static function initialStatus(array $settings, int $people): string
    {
        if ($settings['mode'] === 'manual') return 'pending';
        $max = (int) $settings['auto_max_people'];
        return $max > 0 && $people > $max ? 'pending' : 'confirmed';
    }

    public function timezone(?array $settings = null): \DateTimeZone
    {
        $tz = (string) (($settings ?? $this->config()['settings'])['timezone'] ?? 'Europe/Rome');
        try {
            return new \DateTimeZone($tz);
        } catch (\Throwable) {
            return new \DateTimeZone('Europe/Rome');
        }
    }

    // --- chiusure ed eccezioni ---------------------------------------------

    /** @return list<array{id:int, from:string, to:string, note:string, message:string}> */
    public function closures(): array
    {
        $out = [];
        foreach ($this->items(self::T_CLOSURES)->list() as $c) {
            $v = $c['values'];
            $from = (string) ($v['from'] ?? '');
            if (!self::isDate($from)) continue;
            $to = self::isDate((string) ($v['to'] ?? '')) ? (string) $v['to'] : $from;
            $out[] = ['id' => $c['id'], 'from' => $from, 'to' => max($from, $to), 'note' => (string) ($v['note'] ?? ''), 'message' => (string) ($v['message'] ?? '')];
        }
        usort($out, fn($a, $b) => strcmp($a['from'], $b['from']));
        return $out;
    }

    /** @return array<string, array{id:int, date:string, off:list<string>, closed:bool, message:string}> per data */
    public function exceptions(): array
    {
        $out = [];
        foreach ($this->items(self::T_EXCEPTIONS)->list() as $e) {
            $date = (string) ($e['values']['date'] ?? '');
            if (!self::isDate($date)) continue;
            $out[$date] = ['id' => $e['id'], 'date' => $date, 'off' => array_values(array_filter((array) ($e['values']['off'] ?? []), 'is_string')),
                'closed' => ($e['values']['closed'] ?? false) === true, 'message' => (string) ($e['values']['message'] ?? '')];
        }
        return $out;
    }

    /** Scrive l'eccezione di una data; vuota (niente orari spenti, giorno aperto) la toglie. */
    public function saveException(string $date, array $off, bool $closed, string $message): void
    {
        $items = $this->items(self::T_EXCEPTIONS);
        $items->atomic(function (Items $items) use ($date, $off, $closed, $message): void {
            $current = $items->list(['date' => $date])[0] ?? null;
            $off = array_values(array_unique(array_filter($off, fn($t) => is_string($t) && self::isTime($t))));
            sort($off);
            if (!$off && !$closed) {
                if ($current) $items->delete($current['id']);
                return;
            }
            $items->save(['id' => $current['id'] ?? null, 'values' => ['date' => $date, 'off' => $off, 'closed' => $closed, 'message' => mb_substr($message, 0, 200)]]);
        });
    }

    // --- prenotazioni -------------------------------------------------------

    /** Tutte le prenotazioni (id + valori), eventualmente solo di un periodo [from, to]. */
    public function allBookings(?string $from = null, ?string $to = null): array
    {
        $out = [];
        foreach ($this->bookings()->list() as $b) {
            $d = (string) ($b['values']['date'] ?? '');
            if ($from !== null && $d < $from) continue;
            if ($to !== null && $d > $to) continue;
            $out[] = ['id' => $b['id']] + $b['values'];
        }
        return $out;
    }

    public function booking(int $id): ?array
    {
        $b = $this->bookings()->get($id);
        return $b ? ['id' => $b['id']] + $b['values'] : null;
    }

    /** Salva una prenotazione (array con id e valori, come restituito da booking()). */
    public function saveBooking(array $b): array
    {
        $id = $b['id'] ?? null;
        unset($b['id']);
        $saved = $this->bookings()->save(['id' => $id, 'values' => $b]);
        return ['id' => $saved['id']] + $saved['values'];
    }

    public function byTokenHash(string $hash): ?array
    {
        foreach ($this->bookings()->list(['token_hash' => $hash]) as $b) return ['id' => $b['id']] + $b['values'];
        return null;
    }

    /**
     * La richiesta di un link di approvazione e l'indirizzo a cui era stato mandato.
     *
     * @return array{0: array, 1: string}|null
     */
    public function byReviewHash(string $hash): ?array
    {
        foreach ($this->allBookings() as $b) {
            foreach (is_array($b['review'] ?? null) ? $b['review'] : [] as $r) {
                if (hash_equals((string) ($r['hash'] ?? ''), $hash)) return [$b, (string) $r['to']];
            }
        }
        return null;
    }

    /** Un codice breve mai usato, come K7F-329. */
    public function newCode(array $existing): string
    {
        $taken = array_flip(array_map(fn($b) => (string) ($b['code'] ?? ''), $existing));
        $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        do {
            $code = $letters[random_int(0, 23)] . random_int(1, 9) . $letters[random_int(0, 23)] . '-' . str_pad((string) random_int(0, 999), 3, '0', STR_PAD_LEFT);
        } while (isset($taken[$code]));
        return $code;
    }

    public static function newToken(): array
    {
        $token = rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
        return [$token, hash('sha256', $token)];
    }

    public static function isDate(string $s): bool
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $s) !== 1) return false;
        [$y, $m, $d] = array_map('intval', explode('-', $s));
        return checkdate($m, $d, $y);
    }

    public static function isTime(string $s): bool
    {
        return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $s) === 1;
    }

    /** Una riga nella cronologia della prenotazione. */
    public static function log(array &$b, string $what, string $by = '', ?\DateTimeZone $tz = null): void
    {
        $history = is_array($b['history'] ?? null) ? $b['history'] : [];
        $history[] = ['at' => (new \DateTimeImmutable('now', $tz))->format('Y-m-d H:i'), 'what' => $what, 'by' => $by];
        $b['history'] = array_slice($history, -50);
    }

    /**
     * Toglie i dati personali dalle prenotazioni più vecchie della conservazione scelta.
     * Gira al massimo una volta al giorno, all'apertura del pannello (niente cron sugli hosting).
     */
    public function cleanup(): void
    {
        $config = $this->config();
        $tz = $this->timezone($config['settings']);
        $today = (new \DateTimeImmutable('now', $tz))->format('Y-m-d');
        if (($config['maintenance']['last_cleanup'] ?? '') === $today) return;
        $months = max(1, (int) $config['settings']['retention_months']);
        $limit = (new \DateTimeImmutable('now', $tz))->modify("-{$months} months")->format('Y-m-d');
        $this->bookings()->atomic(function (Items $items) use ($limit): void {
            foreach ($items->list() as $b) {
                $v = $b['values'];
                if (($v['anonymized'] ?? false) === true || (string) ($v['date'] ?? '9999') >= $limit) continue;
                foreach (['first_name', 'last_name', 'phone', 'email', 'notes', 'internal_notes', 'token_hash'] as $k) $v[$k] = '';
                $v['history'] = [];
                $v['emails'] = [];
                $v['review'] = [];
                $v['anonymized'] = true;
                $items->save(['id' => $b['id'], 'values' => $v]);
            }
        });
        $this->saveConfig(['maintenance' => ['last_cleanup' => $today] + $config['maintenance']]);
    }
}
