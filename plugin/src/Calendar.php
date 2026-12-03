<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

/**
 * Gli orari non si salvano: si calcolano da orari della settimana, chiusure,
 * eccezioni per data e prenotazioni. Un orario è un'ora di arrivo; la capienza
 * conta le persone (stati in Store::ACTIVE) che arrivano in un turno, cioè in una fascia, e se
 * si vuole anche in un singolo orario.
 */
final class Calendar
{
    private \DateTimeImmutable $now;
    /** @var array<string, array<string, int>> data => ora => persone */
    private array $booked = [];

    public function __construct(
        private array $rules,
        private array $closures,
        private array $exceptions,
        array $bookings,
        private \DateTimeZone $tz,
        ?\DateTimeImmutable $now = null,
    ) {
        $this->now = ($now ?? new \DateTimeImmutable('now'))->setTimezone($tz);
        foreach ($bookings as $b) {
            if (!in_array($b['status'] ?? '', Store::ACTIVE, true)) continue;
            $d = (string) ($b['date'] ?? '');
            $t = (string) ($b['time'] ?? '');
            $this->booked[$d][$t] = ($this->booked[$d][$t] ?? 0) + (int) ($b['people'] ?? 0);
        }
    }

    public static function fromStore(Store $store, ?array $bookings = null, ?\DateTimeImmutable $now = null): self
    {
        $config = $store->config();
        return new self($config['rules'], $store->closures(), $store->exceptions(), $bookings ?? $store->allBookings(), $store->timezone($config['settings']), $now);
    }

    public function today(): string
    {
        return $this->now->format('Y-m-d');
    }

    public function now(): \DateTimeImmutable
    {
        return $this->now;
    }

    /** Le fasce di un giorno della settimana (1 lunedì … 7 domenica), ognuna con i suoi orari. */
    public function bands(int $weekday): array
    {
        $out = [];
        foreach ((array) ($this->rules['week'][(string) $weekday] ?? []) as $band) {
            if (!is_array($band) || count($band) < 2 || !Store::isTime((string) $band[0]) || !Store::isTime((string) $band[1])) continue;
            $out[] = ['from' => $band[0], 'to' => $band[1], 'capacity' => (int) ($band[2] ?? 0) ?: (int) $this->rules['turn_capacity'], 'times' => self::times($band[0], $band[1], (int) $this->rules['cadence'])];
        }
        return $out;
    }

    public static function times(string $from, string $to, int $cadence): array
    {
        $cadence = in_array($cadence, [15, 30, 60], true) ? $cadence : 30;
        [$h, $m] = array_map('intval', explode(':', $from));
        [$h2, $m2] = array_map('intval', explode(':', $to));
        $out = [];
        for ($t = $h * 60 + $m; $t <= $h2 * 60 + $m2 && count($out) < 96; $t += $cadence) {
            $out[] = sprintf('%02d:%02d', intdiv($t, 60), $t % 60);
        }
        return $out;
    }

    public function closureOn(string $date): ?array
    {
        foreach ($this->closures as $c) {
            if ($date >= $c['from'] && $date <= $c['to']) return $c;
        }
        return null;
    }

    public function bookedAt(string $date, string $time): int
    {
        return $this->booked[$date][$time] ?? 0;
    }

    public function bookedOn(string $date): int
    {
        return array_sum($this->booked[$date] ?? []);
    }

    /**
     * Un giorno com'è: aperto o no (e perché), fasce e orari con persone prenotate.
     * reason: closure | manual | rest | null. Preavviso e orizzonte non chiudono il
     * giorno per il pannello: li applica solo il pubblico (public()).
     */
    public function day(string $date): array
    {
        $weekday = (int) (\DateTimeImmutable::createFromFormat('!Y-m-d', $date, $this->tz) ?: $this->now)->format('N');
        $closure = $this->closureOn($date);
        $exception = $this->exceptions[$date] ?? null;
        $bands = $this->bands($weekday);
        $reason = $closure ? 'closure' : (($exception['closed'] ?? false) ? 'manual' : (!$bands ? 'rest' : null));
        $off = array_flip($exception['off'] ?? []);
        foreach ($bands as &$band) {
            // Anche le prenotazioni a un orario che nel frattempo è stato tolto occupano posti nel turno
            $band['booked'] = array_sum(array_filter($this->booked[$date] ?? [], fn($t) => $t >= $band['from'] && $t <= $band['to'], ARRAY_FILTER_USE_KEY));
            $band['slots'] = array_map(fn($t) => ['time' => $t, 'off' => isset($off[$t]), 'booked' => $this->bookedAt($date, $t)], $band['times']);
            unset($band['times']);
        }
        unset($band);
        return [
            'date' => $date, 'weekday' => $weekday, 'open' => $reason === null, 'reason' => $reason,
            'message' => $closure ? $closure['message'] : (string) ($exception['message'] ?? ''),
            'closure' => $closure, 'bands' => $bands, 'capacity' => (int) $this->rules['capacity'],
        ];
    }

    /** I limiti di un orario, del turno e dell'orario stesso: [posti rimasti, posti totali]. Vuoto: nessun limite. */
    private function limits(array $band, array $slot): array
    {
        $out = [];
        if ($band['capacity'] > 0) $out[] = [$band['capacity'] - $band['booked'], $band['capacity']];
        $cap = (int) $this->rules['capacity'];
        if ($cap > 0) $out[] = [$cap - $slot['booked'], $cap];
        return $out;
    }

    /** L'avviso per il pannello, che può superare la capienza; vuoto se i posti bastano. */
    public function overbooked(string $date, string $time): string
    {
        $day = $this->day($date);
        foreach ($day['bands'] as $band) {
            if ($time < $band['from'] || $time > $band['to']) continue;
            if ($band['capacity'] > 0 && $band['booked'] > $band['capacity']) return "Nel turno {$band['from']}–{$band['to']} ora ci sono {$band['booked']} persone su {$band['capacity']} posti.";
        }
        $n = $this->bookedAt($date, $time);
        return $day['capacity'] > 0 && $n > $day['capacity'] ? "Alle {$time} ora ci sono {$n} persone su {$day['capacity']} posti." : '';
    }

    /** Il primo istante prenotabile online e l'ultimo giorno prenotabile. */
    private function window(): array
    {
        $first = $this->now->modify('+' . max(0, (int) $this->rules['notice_hours']) . ' hours')->format('Y-m-d H:i');
        $last = $this->now->modify('+' . max(0, (int) $this->rules['horizon_days']) . ' days')->format('Y-m-d');
        return [$first, $last];
    }

    /**
     * Un giorno per il modulo pubblico, per N persone: orari con available e few.
     * state: available | full | closed.
     */
    public function public(string $date, int $people): array
    {
        [$first, $last] = $this->window();
        $day = $this->day($date);
        $slots = [];
        $anyCapacity = false;
        if ($day['open'] && $date <= $last && $date >= $this->today()) {
            foreach ($day['bands'] as $band) {
                foreach ($band['slots'] as $s) {
                    if ($s['off'] || "{$date} {$s['time']}" < $first) continue;
                    $limits = $this->limits($band, $s);
                    $ok = !array_filter($limits, fn($l) => $l[0] < $people);
                    if (!$ok) $anyCapacity = true;
                    $slots[] = ['time' => $s['time'], 'available' => $ok, 'few' => $ok && array_filter($limits, fn($l) => $l[0] - $people < max(2, (int) ceil($l[1] * 0.2))) !== []];
                }
            }
        }
        $available = array_filter($slots, fn($s) => $s['available']);
        $state = $available ? 'available' : ($anyCapacity ? 'full' : 'closed');
        return ['date' => $date, 'state' => $state, 'message' => $day['open'] ? '' : $day['message'], 'reason' => $day['reason'], 'slots' => array_values($slots)];
    }

    /** Si può prenotare online questo orario per N persone? */
    public function bookable(string $date, string $time, int $people): bool
    {
        foreach ($this->public($date, $people)['slots'] as $s) {
            if ($s['time'] === $time) return $s['available'];
        }
        return false;
    }

    /** Esiste l'orario in quel giorno (per il pannello, che può superare la capienza)? */
    public function hasSlot(string $date, string $time): bool
    {
        foreach ($this->day($date)['bands'] as $band) {
            foreach ($band['slots'] as $s) if ($s['time'] === $time) return true;
        }
        return false;
    }

    /** I giorni di un mese (AAAA-MM) per il modulo: stato di ognuno. */
    public function month(string $ym, int $people): array
    {
        $start = \DateTimeImmutable::createFromFormat('!Y-m-d', $ym . '-01', $this->tz);
        if (!$start) return [];
        $out = [];
        for ($d = $start; $d->format('Y-m') === $ym; $d = $d->modify('+1 day')) {
            $p = $this->public($d->format('Y-m-d'), $people);
            $out[] = ['date' => $p['date'], 'state' => $p['state'], 'message' => $p['message']];
        }
        return $out;
    }

    /** Fino a quando si può annullare online una prenotazione (Y-m-d H:i). */
    public function cancelUntil(string $date, string $time): string
    {
        $at = \DateTimeImmutable::createFromFormat('Y-m-d H:i', "{$date} {$time}", $this->tz);
        if (!$at) return "{$date} {$time}";
        return $at->modify('-' . max(0, (int) $this->rules['cancel_hours']) . ' hours')->format('Y-m-d H:i');
    }

    public function nowString(): string
    {
        return $this->now->format('Y-m-d H:i');
    }
}
