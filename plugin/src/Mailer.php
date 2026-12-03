<?php
declare(strict_types=1);

namespace Kris\Plugins\Prenotazioni;

defined('KRIS_ROOT') || exit;

use Kris\Plugin\Context;

/**
 * Le email: modelli dell'admin (o predefiniti) con i segnaposto di Kris, resi con
 * Context::renderString e mandati con mail() di PHP in HTML e testo. Kris non manda
 * email per i plugin (docs/2.0/plugin.md, 4.4): consegna e spam dipendono dall'hosting,
 * quindi l'esito di ogni invio resta sulla prenotazione.
 */
final class Mailer
{
    public function __construct(private Context $kris, private Store $store)
    {
    }

    /** Il modello in uso: quello dell'admin per tipo e lingua, altrimenti il predefinito. */
    public static function template(array $config, string $type, string $lang): array
    {
        $lang = $type === 'admin' ? 'it' : Texts::lang($lang);
        $saved = $config['emails'][$type][$lang] ?? null;
        $default = Texts::defaultEmail($type, $lang);
        if (!is_array($saved)) return $default + ['custom' => false];
        return ['subject' => (string) ($saved['subject'] ?? $default['subject']), 'body' => (string) ($saved['body'] ?? $default['body']), 'custom' => true];
    }

    /** I valori dei segnaposto per una prenotazione. */
    public function values(array $b, array $config, string $reason = '', string $token = ''): array
    {
        $lang = (string) ($b['lang'] ?? 'it');
        $s = $config['settings'];
        $calendar = new Calendar($config['rules'], [], [], [], $this->store->timezone($s));
        $until = $calendar->cancelUntil((string) $b['date'], (string) $b['time']);
        return [
            'nome' => (string) ($b['first_name'] ?? ''), 'cognome' => (string) ($b['last_name'] ?? ''),
            'persone' => (string) ($b['people'] ?? ''), 'data' => Texts::date((string) $b['date'], $lang), 'ora' => (string) ($b['time'] ?? ''),
            'codice' => (string) ($b['code'] ?? ''), 'telefono' => (string) ($b['phone'] ?? ''), 'email' => (string) ($b['email'] ?? ''),
            'note' => (string) ($b['notes'] ?? ''),
            'link_gestione' => $token !== '' ? $this->manageUrl($config, $lang, $token) : '',
            'annullabile_fino' => Texts::date(substr($until, 0, 10), $lang, false) . ', ' . substr($until, 11),
            'attivita' => (string) $s['business_name'], 'telefono_attivita' => (string) $s['business_phone'],
            'motivo' => $reason,
        ];
    }

    /** L'indirizzo della pagina di gestione con il gettone; vuoto se la pagina non è scelta. */
    public function manageUrl(array $config, string $lang, string $token): string
    {
        $page = (string) $config['settings']['manage_page'];
        if ($page === '' || preg_match('/^[a-z0-9_-]+$/i', $page) !== 1) return '';
        return $this->kris->siteUrl() . '/index.php?page=' . rawurlencode($page) . '&ln=' . rawurlencode($lang) . '&t=' . rawurlencode($token);
    }

    /** Oggetto, HTML e testo di un modello con dei valori. */
    public function render(array $tpl, array $values): array
    {
        $subject = html_entity_decode(strip_tags($this->kris->renderString(htmlspecialchars($tpl['subject'], ENT_NOQUOTES, 'UTF-8'), $values)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $subject = trim(preg_replace('/\s+/', ' ', $subject) ?? '');
        // Prima il filtro del testo formattato (niente script nel corpo), poi i segnaposto
        $clean = $this->kris->renderString('{{corpo}}', ['corpo' => $tpl['body']], ['corpo' => 'richtext']);
        // Un paragrafo rimasto vuoto ({{#if motivo}} senza motivo) non si manda
        $html = self::autolink(preg_replace('~<p>(\s|&nbsp;)*</p>~i', '', $this->kris->renderString($clean, $values)) ?? '');
        return ['subject' => $subject, 'html' => $html, 'text' => self::text($html)];
    }

    /**
     * Manda un'email di una prenotazione e ne registra l'esito su $b (il chiamante salva).
     * Per conferma e richiesta ricevuta crea un gettone nuovo: il link dell'ultima email vale.
     */
    public function sendBooking(string $type, array &$b, array $config, string $reason = '', string $by = ''): bool
    {
        $to = (string) ($b['email'] ?? '');
        if (!self::validEmail($to)) return false;
        $token = '';
        if (in_array($type, ['confirm', 'received'], true)) {
            [$token, $hash] = Store::newToken();
            $b['token_hash'] = $hash;
        }
        $mail = $this->render(self::template($config, $type, (string) ($b['lang'] ?? 'it')), $this->values($b, $config, $reason, $token));
        $ok = $this->send($to, $mail, $config);
        $emails = is_array($b['emails'] ?? null) ? $b['emails'] : [];
        $emails[] = ['type' => $type, 'at' => (new \DateTimeImmutable('now', $this->store->timezone($config['settings'])))->format('Y-m-d H:i'), 'ok' => $ok, 'to' => $to];
        $b['emails'] = array_slice($emails, -20);
        if (!$ok) $this->kris->log("Email «{$type}» per la prenotazione {$b['code']} non partita (mail() ha risposto di no).");
        return $ok;
    }

    /** Gli indirizzi scritti nelle impostazioni, separati da virgole, spazi o righe. */
    public static function addresses(string $list): array
    {
        return array_values(array_unique(preg_split('/[\s,;]+/', mb_strtolower($list), -1, PREG_SPLIT_NO_EMPTY) ?: []));
    }

    /** Chi può approvare dall'email adesso: togliere un indirizzo o spegnere l'opzione annulla anche i link già mandati. */
    public static function reviewers(array $settings): array
    {
        $on = $settings['notify'] === true && $settings['notify_decide'] === true && $settings['manage_page'] !== '' && $settings['site_url'] !== '';
        return $on ? self::addresses((string) $settings['notify_email']) : [];
    }

    /**
     * L'avviso agli indirizzi delle notifiche (solo italiano). $tokens (indirizzo => gettone)
     * aggiunge i link per decidere: ognuno riceve il suo, così la cronologia dice chi ha deciso.
     */
    public function notifyAdmin(array $b, array $config, string $what = '', array $tokens = []): void
    {
        $s = $config['settings'];
        if (($s['notify'] ?? false) !== true) return;
        $mail = $this->render(self::template($config, 'admin', 'it'), $this->values($b, $config));
        if ($what !== '') $mail['subject'] = $what . ': ' . $mail['subject'];
        foreach (self::addresses((string) $s['notify_email']) as $to) {
            $own = isset($tokens[$to]) ? self::withReviewLinks($mail, $s, $tokens[$to]) : $mail;
            if (!$this->send($to, $own, $config)) $this->kris->log('Avviso a un indirizzo delle notifiche non partito.');
        }
    }

    /**
     * L'indirizzo del sito è quello salvato dal pannello, mai quello della richiesta: chi prenota
     * potrebbe falsificare l'intestazione Host. Il gettone sta dopo #, quindi non arriva nei log.
     */
    private static function withReviewLinks(array $mail, array $s, string $token): array
    {
        $url = fn(string $do) => $s['site_url'] . '/index.php?page=' . rawurlencode((string) $s['manage_page']) . "#kb-{$do}={$token}";
        $btn = fn(string $do, string $label, string $bg) => '<a href="' . htmlspecialchars($url($do), ENT_QUOTES, 'UTF-8')
            . '" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border-radius:6px;background:' . $bg . ';color:#ffffff;text-decoration:none">' . $label . '</a>';
        $note = 'I link valgono solo per questa richiesta, per ' . Store::REVIEW_DAYS . ' giorni. Non inoltrare questa email: chi la riceve può decidere al posto tuo.';
        $mail['html'] .= '<p>' . $btn('accetta', 'Accetta', '#166534') . $btn('rifiuta', 'Rifiuta', '#b91c1c') . '</p><p style="font-size:13px;color:#6b7280">' . $note . '</p>';
        $mail['text'] .= "\nAccetta: {$url('accetta')}\n\nRifiuta: {$url('rifiuta')}\n\n{$note}\n";
        return $mail;
    }

    public function send(string $to, array $mail, array $config): bool
    {
        if (!self::validEmail($to)) return false;
        $s = $config['settings'];
        $host = (string) (parse_url($this->kris->siteUrl(), PHP_URL_HOST) ?: 'localhost');
        $from = self::validEmail((string) $s['sender_email']) ? (string) $s['sender_email'] : 'noreply@' . preg_replace('/^www\./', '', $host);
        $name = trim((string) ($s['sender_name'] ?: $s['business_name']));
        $boundary = 'kris-' . bin2hex(random_bytes(8));
        $headers = [
            'MIME-Version: 1.0',
            'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
            'From: ' . ($name !== '' ? mb_encode_mimeheader(str_replace(['"', "\r", "\n"], '', $name), 'UTF-8') . ' ' : '') . '<' . $from . '>',
        ];
        if (self::validEmail((string) $s['reply_to'])) $headers[] = 'Reply-To: ' . $s['reply_to'];
        $html = '<!doctype html><html><body style="margin:0;padding:24px;background:#f6f6f3;font-family:Georgia,serif;font-size:16px;line-height:1.6;color:#17171a">'
            . '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:24px">' . $mail['html'] . '</div></body></html>';
        $body = "--{$boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($mail['text']))
            . "--{$boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html))
            . "--{$boundary}--\r\n";
        try {
            // Solo sviluppo (tools/dev-prepend.php): le email finiscono in file .eml invece di partire
            if (defined('KRIS_PRENOTAZIONI_MAILDIR')) {
                $file = rtrim((string) constant('KRIS_PRENOTAZIONI_MAILDIR'), '/') . '/' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.eml';
                return file_put_contents($file, "To: {$to}\r\nSubject: " . mb_encode_mimeheader($mail['subject'], 'UTF-8') . "\r\n" . implode("\r\n", $headers) . "\r\n\r\n" . $body) !== false;
            }
            return @mail($to, mb_encode_mimeheader($mail['subject'], 'UTF-8'), $body, implode("\r\n", $headers));
        } catch (\Throwable) {
            return false;
        }
    }

    public static function validEmail(string $email): bool
    {
        return strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false && !preg_match('/[\r\n]/', $email);
    }

    /** Gli indirizzi scritti come testo diventano link (il segnaposto {{link_gestione}} nel testo). */
    private static function autolink(string $html): string
    {
        $parts = preg_split('/(<a\b[^>]*>.*?<\/a>|<[^>]+>)/is', $html, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [$html];
        foreach ($parts as $i => $p) {
            if ($p === '' || $p[0] === '<') continue;
            $parts[$i] = preg_replace('~https?://[^\s<>"\']+~', '<a href="$0">$0</a>', $p) ?? $p;
        }
        return implode('', $parts);
    }

    private static function text(string $html): string
    {
        $html = preg_replace_callback('~<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>~is',
            fn($m) => strip_tags($m[2]) === $m[1] ? $m[1] : $m[2] . ' (' . $m[1] . ')', $html) ?? $html;
        $html = preg_replace('~</(p|h[1-6]|li|blockquote)>|<br\s*/?>~i', "\n", $html) ?? $html;
        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = preg_replace("~[ \t]+\n~", "\n", $text) ?? $text;
        return trim(preg_replace("~\n{2,}~", "\n\n", str_replace("\n", "\n\n", $text)) ?? $text) . "\n";
    }
}
