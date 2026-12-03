<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

/**
 * Testi predefiniti (italiano e inglese; le altre lingue usano l'inglese), date
 * nella lingua della prenotazione e messaggi del modulo pubblico.
 */
final class Texts
{
    public const EMAILS = ['confirm', 'received', 'rejected', 'cancelled', 'admin'];

    /** Segnaposto ammessi in ogni modello. */
    public const PLACEHOLDERS = ['nome', 'cognome', 'persone', 'data', 'ora', 'codice', 'telefono', 'email', 'note',
        'link_gestione', 'annullabile_fino', 'attivita', 'telefono_attivita', 'motivo'];

    public static function lang(string $lang): string
    {
        return $lang === 'it' ? 'it' : 'en';
    }

    public static function defaultRules(): array
    {
        $bands = [['12:00', '14:00'], ['19:00', '22:00']];
        return [
            // turn_capacity: posti per turno (fascia); capacity: posti per orario di arrivo. 0: nessun limite
            'cadence' => 30, 'turn_capacity' => 40, 'capacity' => 0, 'min_people' => 1, 'max_people' => 10,
            'notice_hours' => 2, 'horizon_days' => 60, 'cancel_hours' => 2,
            // Giorni ISO: 1 lunedì … 7 domenica. Una fascia è [primo arrivo, ultimo arrivo, posti (facoltativi)]
            'week' => ['1' => [], '2' => $bands, '3' => $bands, '4' => $bands, '5' => $bands, '6' => $bands, '7' => [['12:00', '14:30']]],
        ];
    }

    public static function defaultSettings(): array
    {
        return [
            // auto_max_people: con mode auto, oltre queste persone serve l'approvazione (0: nessun limite)
            'mode' => 'auto', 'auto_max_people' => 0, 'business_name' => '', 'business_phone' => '',
            'sender_name' => '', 'sender_email' => '', 'reply_to' => '',
            // notify_email: uno o più indirizzi separati da virgola. notify_decide: possono approvare dall'email
            'notify' => false, 'notify_email' => '', 'notify_decide' => false, 'site_url' => '', 'notes_field' => true,
            'manage_page' => '', 'retention_months' => 12, 'timezone' => 'Europe/Rome',
        ];
    }

    public static function defaultTerms(): array
    {
        return [
            'version' => 1,
            'it' => ['label' => 'Ho letto e accetto le condizioni di prenotazione', 'text' => '<p>Il tavolo resta riservato per 15 minuti dall\'orario scelto. Puoi annullare online dal link nell\'email di conferma; dopo il termine indicato, avvisaci per telefono.</p>'],
            'en' => ['label' => 'I have read and accept the booking terms', 'text' => '<p>Your table is held for 15 minutes after the booked time. You can cancel online from the link in the confirmation email; after the stated deadline, please phone us.</p>'],
        ];
    }

    public static function defaultReasons(): array
    {
        return [
            'it' => ['Siamo al completo in quell\'orario', 'Il locale è riservato per un evento privato', 'Per gruppi così numerosi chiamaci per organizzare'],
            'en' => ['We are fully booked at that time', 'The venue is reserved for a private event', 'For large groups please call us to arrange'],
        ];
    }

    /** Il modello predefinito di un'email: ['subject' => …, 'body' => HTML]. */
    public static function defaultEmail(string $type, string $lang): array
    {
        $it = [
            'confirm' => ['Prenotazione confermata da {{attivita}}',
                '<p>Ciao {{nome}},</p><p>ti aspettiamo {{data}} alle {{ora}}, per {{persone}} persone. Il codice della prenotazione è <strong>{{codice}}</strong>.</p><p>Se non puoi venire, annulla da qui entro {{annullabile_fino}}: {{link_gestione}}</p><p>{{attivita}} · {{telefono_attivita}}</p>'],
            'received' => ['Abbiamo ricevuto la tua richiesta',
                '<p>Ciao {{nome}},</p><p>abbiamo ricevuto la richiesta per {{persone}} persone, {{data}} alle {{ora}}.</p><p>Ti scriviamo appena la confermiamo.</p><p>{{attivita}} · {{telefono_attivita}}</p>'],
            'rejected' => ['La tua richiesta da {{attivita}}',
                '<p>Ciao {{nome}},</p><p>purtroppo non possiamo accogliervi {{data}} alle {{ora}}.</p><p>{{#if motivo}}{{motivo}}.{{/if}}</p><p>Chiamaci al {{telefono_attivita}} per trovare un altro giorno.</p>'],
            'cancelled' => ['Prenotazione annullata',
                '<p>Ciao {{nome}},</p><p>la prenotazione {{codice}} per {{data}} alle {{ora}} è stata annullata.</p><p>{{#if motivo}}{{motivo}}.{{/if}}</p><p>Per qualsiasi cosa chiamaci al {{telefono_attivita}}.</p>'],
            'admin' => ['Nuova prenotazione: {{nome}} {{cognome}}, {{persone}} persone',
                '<p>{{nome}} {{cognome}} ha prenotato per {{persone}} persone, {{data}} alle {{ora}} (codice {{codice}}).</p><p>Telefono {{telefono}} · email {{email}}</p><p>{{#if note}}Note: {{note}}{{/if}}</p>'],
        ];
        $en = [
            'confirm' => ['Your booking at {{attivita}} is confirmed',
                '<p>Hi {{nome}},</p><p>we look forward to seeing you on {{data}} at {{ora}}, party of {{persone}}. Your booking code is <strong>{{codice}}</strong>.</p><p>Can\'t make it? Cancel here by {{annullabile_fino}}: {{link_gestione}}</p><p>{{attivita}} · {{telefono_attivita}}</p>'],
            'received' => ['We received your request',
                '<p>Hi {{nome}},</p><p>we received your request for {{persone}}, {{data}} at {{ora}}.</p><p>We\'ll write again once it is confirmed.</p><p>{{attivita}} · {{telefono_attivita}}</p>'],
            'rejected' => ['Your request at {{attivita}}',
                '<p>Hi {{nome}},</p><p>unfortunately we can\'t seat you on {{data}} at {{ora}}.</p><p>{{#if motivo}}{{motivo}}.{{/if}}</p><p>Call us on {{telefono_attivita}} to find another day.</p>'],
            'cancelled' => ['Booking cancelled',
                '<p>Hi {{nome}},</p><p>booking {{codice}} for {{data}} at {{ora}} has been cancelled.</p><p>{{#if motivo}}{{motivo}}.{{/if}}</p><p>For anything else call us on {{telefono_attivita}}.</p>'],
        ];
        $set = ($type === 'admin' || self::lang($lang) === 'it') ? $it : $en;
        [$subject, $body] = $set[$type] ?? $it['confirm'];
        return ['subject' => $subject, 'body' => $body];
    }

    private const MONTHS = [
        'it' => ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
        'en' => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ];
    private const DAYS = [
        'it' => ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
        'en' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    ];

    /** «sabato 12 dicembre 2026»; senza anno «sabato 12 dicembre». */
    public static function date(string $ymd, string $lang, bool $year = true): string
    {
        $l = self::lang($lang);
        $t = \DateTimeImmutable::createFromFormat('!Y-m-d', $ymd);
        if (!$t) return $ymd;
        $s = self::DAYS[$l][(int) $t->format('N') - 1] . ' ' . (int) $t->format('j') . ' ' . self::MONTHS[$l][(int) $t->format('n') - 1];
        return $year ? $s . ' ' . $t->format('Y') : $s;
    }

    /** Messaggi del modulo e della pagina di gestione. */
    public static function msg(string $key, string $lang, array $vars = []): string
    {
        $m = [
            'it' => [
                'required' => 'Campo obbligatorio.',
                'email' => 'Scrivi un indirizzo email valido.',
                'phone' => 'Scrivi un numero di telefono valido.',
                'terms' => 'Per prenotare devi accettare le condizioni.',
                'people' => 'Scegli da {min} a {max} persone.',
                'slot_gone' => 'Questo orario si è appena riempito: scegline un altro.',
                'slot_invalid' => 'Questo orario non è prenotabile.',
                'duplicate' => 'Hai già una prenotazione a quest\'ora con questo indirizzo email.',
                'token' => 'Il link non è valido. Controlla l\'email o chiamaci.',
                'too_late' => 'Non è più possibile annullare online: chiamaci.',
                'already' => 'Questa prenotazione è già annullata.',
                'past' => 'Questa prenotazione è già passata.',
                'cancelled' => 'Prenotazione annullata. Ti abbiamo mandato un\'email.',
                'closed' => 'Chiuso',
                'rest' => 'Giorno di riposo',
            ],
            'en' => [
                'required' => 'This field is required.',
                'email' => 'Enter a valid email address.',
                'phone' => 'Enter a valid phone number.',
                'terms' => 'You need to accept the terms to book.',
                'people' => 'Choose between {min} and {max} people.',
                'slot_gone' => 'This time has just filled up: please pick another one.',
                'slot_invalid' => 'This time cannot be booked.',
                'duplicate' => 'You already have a booking at this time with this email address.',
                'token' => 'This link is not valid. Check your email or call us.',
                'too_late' => 'It is too late to cancel online: please call us.',
                'already' => 'This booking is already cancelled.',
                'past' => 'This booking is in the past.',
                'cancelled' => 'Booking cancelled. We sent you an email.',
                'closed' => 'Closed',
                'rest' => 'Closed',
            ],
        ];
        $s = $m[self::lang($lang)][$key] ?? $key;
        foreach ($vars as $k => $v) $s = str_replace('{' . $k . '}', (string) $v, $s);
        return $s;
    }

    /** Le etichette del blocco pronto. */
    public static function ui(string $lang): array
    {
        return self::lang($lang) === 'it' ? [
            'title' => 'Prenota un tavolo', 'people' => 'Persone', 'day' => 'Giorno', 'time' => 'Orario',
            'first_name' => 'Nome', 'last_name' => 'Cognome', 'phone' => 'Telefono', 'email' => 'Email', 'notes' => 'Note',
            'notes_hint' => 'Allergie, seggiolone, occasioni', 'show_terms' => 'Leggi le condizioni', 'privacy' => 'Informativa privacy',
            'submit' => 'Conferma la prenotazione', 'prev' => 'Mese precedente', 'next' => 'Mese successivo',
            'pick_day' => 'Scegli un giorno per vedere gli orari.', 'no_slots' => 'Nessun orario disponibile in questo giorno.',
            'few' => 'ultimi posti', 'loading' => 'Carico…', 'sending' => 'Invio…', 'error' => 'Qualcosa non ha funzionato. Riprova.',
            'done_confirmed' => 'Prenotazione confermata', 'done_pending' => 'Richiesta ricevuta',
            'done_confirmed_text' => 'Ti abbiamo mandato un\'email con i dettagli e il link per annullare.',
            'done_pending_text' => 'Ti scriviamo appena la confermiamo.', 'code' => 'Codice',
            'manage_title' => 'La tua prenotazione', 'cancel' => 'Annulla la prenotazione', 'cancel_ask' => 'Vuoi annullare la prenotazione?',
            'cancel_ask_text' => 'Il tavolo torna disponibile per altri: non si può tornare indietro.', 'cancel_yes' => 'Sì, annulla', 'cancel_keep' => 'No, tienila', 'close' => 'Chiudi',
            'cancel_until' => 'Puoi annullare online fino a',
            'call' => 'Per modifiche chiamaci', 'people_n' => 'persone',
            'week' => ['L', 'M', 'M', 'G', 'V', 'S', 'D'],
            'months' => self::MONTHS['it'],
        ] : [
            'title' => 'Book a table', 'people' => 'People', 'day' => 'Day', 'time' => 'Time',
            'first_name' => 'First name', 'last_name' => 'Last name', 'phone' => 'Phone', 'email' => 'Email', 'notes' => 'Notes',
            'notes_hint' => 'Allergies, high chair, occasions', 'show_terms' => 'Read the terms', 'privacy' => 'Privacy policy',
            'submit' => 'Confirm booking', 'prev' => 'Previous month', 'next' => 'Next month',
            'pick_day' => 'Pick a day to see the times.', 'no_slots' => 'No times available on this day.',
            'few' => 'last seats', 'loading' => 'Loading…', 'sending' => 'Sending…', 'error' => 'Something went wrong. Please try again.',
            'done_confirmed' => 'Booking confirmed', 'done_pending' => 'Request received',
            'done_confirmed_text' => 'We sent you an email with the details and a link to cancel.',
            'done_pending_text' => 'We will write again once it is confirmed.', 'code' => 'Code',
            'manage_title' => 'Your booking', 'cancel' => 'Cancel booking', 'cancel_ask' => 'Do you want to cancel your booking?',
            'cancel_ask_text' => 'Your table will be offered to others: this cannot be undone.', 'cancel_yes' => 'Yes, cancel it', 'cancel_keep' => 'No, keep it', 'close' => 'Close',
            'cancel_until' => 'You can cancel online until',
            'call' => 'For changes call us', 'people_n' => 'people',
            'week' => ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
            'months' => self::MONTHS['en'],
        ];
    }
}
