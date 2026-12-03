# Prenotazioni — plugin di Kris

Prenotazione di un orario con numero di persone sul sito, email di conferma con link per annullare, pannello a schermo intero nell'editor per prenotazioni e disponibilità.

- **Sito.** Il visitatore sceglie persone, giorno e orario fra quelli liberi, scrive nome, cognome, telefono ed email, accetta le condizioni e conferma. Riceve un'email con il codice e il link per annullare (fino a N ore prima).
- **Pannello** (`/kris-admin/#/app/prenotazioni`, voce «Prenotazioni» nella barra laterale; un link diretto senza sessione passa dal login e torna lì): elenco del giorno e calendario del mese, richieste da approvare, nuova prenotazione telefonica, esportazione CSV; orari della settimana, regole, orari disattivati in un giorno, giorni e periodi chiusi; modelli delle email con segnaposto; impostazioni (conferma automatica, anche solo fino a un numero di persone, o approvazione di ogni richiesta).
- **Dati** nei tipi `plg_prenotazioni_*` dell'archivio di Kris (consigliato l'archivio nel database). Nessun cookie, nessun dominio esterno.

Contratto dei plugin: `docs/2.0/plugin.md` in [kris-cms](https://github.com/fellarrusto/kris-cms). Richiede Kris 2.2.0 (schermata a schermo intero, template dei blocchi dal tema, `Context::renderString`).

## Mettere il modulo nel tema

Il plugin non crea pagine: si aggiungono al sito, con header e footer del tema, e si registrano in `schema.pages`.

**1. La pagina del modulo (obbligatoria).** Il blocco può stare anche in una pagina che c'è già:

```html
<!-- template/prenota.html -->
<div k-plugin="prenotazioni:modulo"></div>
```

**2. La pagina dei link nelle email (facoltativa).** Serve al cliente per vedere e annullare la sua prenotazione, e a chi riceve gli avvisi per accettarla, rifiutarla o annullarla. Senza, i link aprono la pagina del modulo, che mostra la prenotazione in una finestra: il plugin la riconosce dalla prima visita. Per averne una dedicata, fuori dalla sitemap:

```html
<!-- template/prenotazione.html -->
<div k-plugin="prenotazioni:gestione"></div>
```

e poi, nel pannello, Impostazioni › **Pagina dei link nelle email**. Va creata e scelta anche se il sito non usa il blocco `modulo` ma un'interfaccia scritta da zero (sotto, «Script e API»).

Sono pagine pubbliche, ma non mostrano nessuna prenotazione a chi le apre da solo: i dati compaiono solo dal link segreto dell'email, e solo per quella prenotazione.

L'integrazione è a strati: ci si ferma dove basta.

### 1. Blocco pronto

Il blocco rende un modulo completo e accessibile, con lo stile minimo di `assets/plugins/prenotazioni/booking.css`. Il tema lo adatta con le variabili, sul blocco o su `:root`:

```css
.kb { --kb-accent: #8a1c1c; --kb-on-accent: #fff; --kb-radius: 2px; --kb-font: "Fraunces", serif; --kb-line: #d8d2c4; }
```

Variabili: `--kb-accent`, `--kb-on-accent`, `--kb-text`, `--kb-muted`, `--kb-line`, `--kb-surface`, `--kb-soft`, `--kb-error`, `--kb-radius`, `--kb-font`, `--kb-gap`. Con `<div k-plugin="prenotazioni:modulo" data-style="none"></div>` lo stile del plugin non si carica: tutto il CSS è del tema (classi `kb-*`).

### 2. Markup del tema

Il tema sostituisce il markup del blocco con `template/plugin-prenotazioni-modulo.html` (e `template/plugin-prenotazioni-gestione.html`): un template come gli altri, quindi lo scrivono anche staging e Kris Agent. Lo script si aggancia agli attributi, non alle classi.

| Attributo | Dove | Cosa |
| --- | --- | --- |
| `data-kris-booking="{{config_json}}"` | il contenitore del modulo (meglio un `<form>`) | obbligatorio: lo script parte da qui |
| `data-kb-field="persone"` | `<select>` (riempito da min a max se vuoto) o `<input type="number">` | |
| `data-kb-calendar` | un contenitore vuoto | lo script disegna il mese (classi `kb-cal-*`, giorni `is-available`, `is-full`, `is-closed`) |
| `data-kb-field="data"` | in alternativa al calendario, un `<input type="date">` | |
| `data-kb-slots` | il contenitore degli orari | con un `<template>` dentro, ogni orario è una copia del suo primo elemento (`[data-kb-slot-time]` per l'ora, `[data-kb-slot-few]` mostrato agli ultimi posti); senza, pulsanti `kb-slot` |
| `data-kb-details` | i campi dei dati | nascosto finché non si sceglie l'orario (facoltativo) |
| `data-kb-summary` | un testo | giorno, ora e persone scelti |
| `data-kb-field="nome"`, `cognome`, `telefono`, `email`, `note`, `condizioni` (checkbox), `sito_web` (campo esca nascosto), `kris_form_token` (hidden, `{{form_token}}`) | i campi | |
| `data-kb-error="campo"`, `data-kb-error` | i messaggi | per un campo, o generale |
| `data-kb-submit` | il pulsante | |
| `data-kb-done` | il riquadro finale | con figli `data-kb-out="title|text|code|date|time|people"` li riempie; senza, scrive un riepilogo |
| `<script src="{{script}}" defer></script>` | in fondo | lo script del plugin |

Variabili dei template: `{{lang}}`, `{{min_persone}}`, `{{max_persone}}`, `{{note_attive}}`, `{{etichetta_condizioni}}`, `{{condizioni}}` (HTML filtrato), `{{privacy_url}}`, `{{telefono_attivita}}`, `{{form_token}}`, `{{config_json}}`, `{{script}}`, `{{stile}}`, `{{con_stile}}` e le etichette predefinite `{{ui_*}}` (`ui_people`, `ui_submit`, `ui_pick_day`…). Valgono anche i contenuti del sito, come in ogni template: `{{prenota_testi.titolo}}` per etichette che il cliente modifica dall'editor.

Nella pagina di gestione: `data-kris-booking-manage="{{config_json}}"`, `data-kb-manage-out` (riepilogo) oppure figli `data-kb-out="name|date|time|people|code|until|message|phone"`, `data-kb-cancel` (il pulsante: lo script chiede sempre conferma prima di annullare), `data-kb-error`.

### 3. Script e API

`window.KrisBooking.client({ lang })` dà le chiamate, per un'interfaccia scritta da zero:

```js
const kb = KrisBooking.client({ lang: document.documentElement.lang })
const cfg = await kb.config()                 // min_people, max_people, terms_label, terms_html, form_token, today, last_day, ui
const { days } = await kb.days('2026-12', 2)   // [{ date, state: available|full|closed, message }]
const day = await kb.slots('2026-12-12', 2)     // { state, message, slots: [{ time, available, few }] }
const r = await kb.book({ persone: 2, data: '2026-12-12', ora: '20:30', nome, cognome, telefono, email, note, condizioni: true, kris_form_token: cfg.form_token })
// r.status: confirmed | pending; errori: err.status 422 (err.data.errors per campo), 409 (orario pieno, err.data.slots), 403 (gettone scaduto)
```

`kb.cancel(token)` annulla subito: un'interfaccia propria deve chiedere conferma al cliente prima di chiamarlo.

`KrisBooking.mount(elemento)` collega un modulo aggiunto dopo il caricamento. Eventi su `document` (e sull'elemento): `kris-booking:ready`, `:days`, `:slots`, `:booked`, `:cancelled`, `:error`.

### 4. Endpoint

`index.php?kris_plugin=prenotazioni&endpoint=<nome>` (o `/kris-plugin/prenotazioni/<nome>`), con `lang`:

| Endpoint | Metodo | Limite | |
| --- | --- | --- | --- |
| `config` | GET | 60/1m | regole per il modulo, condizioni, gettone |
| `giorni` | GET `mese`, `persone` | 60/1m | stato dei giorni |
| `slot` | GET `data`, `persone` | 60/1m | orari di un giorno |
| `prenota` | POST (gettone) | 5/10m | la prenotazione |
| `dettaglio` | GET `t` | 20/10m | riepilogo dal gettone dell'email |
| `annulla` | POST `t` | 10/10m | annulla entro la soglia |
| `richiesta` | POST `t` | 30/10m | riepilogo di una prenotazione dal link di chi gestisce |
| `decidi` | POST `t`, `decisione` (`accetta`, `rifiuta`, `annulla`), `motivo` | 30/10m | accetta o rifiuta la richiesta, annulla la prenotazione confermata |


## Email

Modelli per tipo (conferma, richiesta ricevuta, rifiutata, annullata, avviso all'admin) e per lingua (italiano e inglese; l'avviso all'admin solo italiano), con i segnaposto `{{nome}}`, `{{cognome}}`, `{{persone}}`, `{{data}}`, `{{ora}}`, `{{codice}}`, `{{telefono}}`, `{{email}}`, `{{note}}`, `{{link_gestione}}`, `{{annullabile_fino}}`, `{{attivita}}`, `{{telefono_attivita}}`, `{{motivo}}` e le condizioni di Kris (`{{#if motivo}}…{{/if}}`). Partono con `mail()` di PHP: su alcuni hosting non arrivano o finiscono nello spam. Il pannello ha «Invia una prova» e segna nell'elenco le email non partite, con «Riprova l'invio». Nella scheda di ogni prenotazione resta il testo delle email inviate al cliente. Un paragrafo con `{{link_gestione}}` non si manda quando il link non c'è.

### Approvare e annullare dall'email

Impostazioni › **Avvisami delle nuove prenotazioni**: uno o più indirizzi e, se attivo, i link per decidere: «Accetta» e «Rifiuta» per le richieste da approvare, «Annulla la prenotazione» per quelle già confermate. Chi li apre non ha bisogno di un account di Kris; si aprono nella pagina dei link nelle email.

- Ogni link vale per una sola prenotazione e non oltre l'orario prenotato; per approvare, al massimo 7 giorni. Dopo aver accettato, lo stesso link serve ad annullare. Aprirlo non cambia niente: si decide con un pulsante nella pagina.
- Ogni destinatario ha il suo gettone: la cronologia dice chi ha deciso. Togliere l'indirizzo o spegnere l'opzione annulla i link già mandati.
- Nell'archivio c'è solo l'impronta del gettone; nell'indirizzo sta dopo `#`, quindi non finisce nei log del server.
- Al cliente arrivano solo i motivi dell'elenco, mai testo libero.

## Limiti

- Niente cron sugli hosting condivisi: nessun promemoria il giorno prima, nessuna scadenza automatica delle richieste in attesa. L'anonimizzazione dei dati vecchi parte all'apertura del pannello.
- La capienza conta le persone prenotate in un **turno** (una fascia degli orari della settimana) e, se si vuole, quelle che arrivano alla stessa ora. Non segue quando i tavoli si liberano: per due giri di tavoli si creano due turni.
- Nell'anteprima dello staging i plugin non girano: il blocco lì non compare.
- L'informativa privacy del sito va aggiornata dal cliente (dati raccolti, conservazione).

## Sviluppo

```sh
cd editor && npm install && npm run build      # il pannello in plugin/public/editor/
php -d extension=sodium -d extension=zip tools/dev-install.php --site <copia del sito> --kris <kris-cms>
php -d auto_prepend_file=tools/dev-prepend.php -S 127.0.0.1:8765 -t <copia del sito>   # le email in file .eml
```

Release: `php <kris-cms>/tools/plugin-release.php --key … --changelog "…" --publish` dalla radice di questa repository.
