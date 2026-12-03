# Prenotazioni — plugin di Kris

Prenotazione di un orario con numero di persone sul sito, email di conferma con link per annullare, pannello a schermo intero nell'editor per prenotazioni e disponibilità.

- **Sito.** Il visitatore sceglie persone, giorno e orario fra quelli liberi, scrive nome, cognome, telefono ed email, accetta le condizioni e conferma. Riceve un'email con il codice e il link per annullare (fino a N ore prima).
- **Pannello** (`/kris-admin/#/app/prenotazioni`, voce «Prenotazioni» nella barra laterale; un link diretto senza sessione passa dal login e torna lì): elenco del giorno e calendario del mese, richieste da approvare, nuova prenotazione telefonica, esportazione CSV; orari della settimana, regole, orari disattivati in un giorno, giorni e periodi chiusi; modelli delle email con segnaposto; impostazioni (conferma automatica, anche solo fino a un numero di persone, o approvazione di ogni richiesta).
- **Dati** nei tipi `plg_prenotazioni_*` dell'archivio di Kris (consigliato l'archivio nel database). Nessun cookie, nessun dominio esterno.

Contratto dei plugin: `docs/2.0/plugin.md` in [kris-cms](https://github.com/fellarrusto/kris-cms). Richiede Kris 2.2.0 (schermata a schermo intero, template dei blocchi dal tema, `Context::renderString`).

## Mettere il modulo nel tema

Due pagine del sito, registrate in `schema.pages` (fuori dalla sitemap la seconda):

```html
<!-- template/prenota.html: il modulo -->
<div k-plugin="prenotazioni:modulo"></div>

<!-- template/prenotazione.html: la pagina del link nell'email, per vedere e annullare -->
<div k-plugin="prenotazioni:gestione"></div>
```

Poi nel pannello, Impostazioni › **Pagina per annullare**: la seconda pagina. Senza, le email non hanno il link.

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

Nella pagina di gestione: `data-kris-booking-manage="{{config_json}}"`, `data-kb-manage-out` (riepilogo) oppure figli `data-kb-out="name|date|time|people|code|until|message|phone"`, `data-kb-cancel` (il pulsante), `data-kb-error`.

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
| `richiesta` | POST `t` | 30/10m | riepilogo di una richiesta dal link di approvazione |
| `decidi` | POST `t`, `decisione` (`accetta`, `rifiuta`), `motivo` | 30/10m | accetta o rifiuta la richiesta |


## Email

Modelli per tipo (conferma, richiesta ricevuta, rifiutata, annullata, avviso all'admin) e per lingua (italiano e inglese; l'avviso all'admin solo italiano), con i segnaposto `{{nome}}`, `{{cognome}}`, `{{persone}}`, `{{data}}`, `{{ora}}`, `{{codice}}`, `{{telefono}}`, `{{email}}`, `{{note}}`, `{{link_gestione}}`, `{{annullabile_fino}}`, `{{attivita}}`, `{{telefono_attivita}}`, `{{motivo}}` e le condizioni di Kris (`{{#if motivo}}…{{/if}}`). Partono con `mail()` di PHP: su alcuni hosting non arrivano o finiscono nello spam. Il pannello ha «Invia una prova» e segna nell'elenco le email non partite, con «Riprova l'invio».

### Approvare dall'email

Impostazioni › **Avvisami delle nuove prenotazioni**: uno o più indirizzi e, se attivo, i link «Accetta» e «Rifiuta» nelle email delle richieste da approvare. Chi li apre non ha bisogno di un account; la pagina è quella per annullare (`prenotazioni:gestione`).

- Il link vale per una sola richiesta, finché è da approvare, al massimo 7 giorni e non oltre l'orario prenotato. Aprirlo non cambia niente: si decide con un pulsante nella pagina.
- Ogni destinatario ha il suo gettone: la cronologia dice chi ha deciso. Togliere l'indirizzo o spegnere l'opzione annulla i link già mandati.
- Nell'archivio c'è solo l'impronta del gettone; nell'indirizzo sta dopo `#`, quindi non finisce nei log del server.
- Al cliente arrivano solo i motivi dell'elenco, mai testo libero.

## Limiti

- Niente cron sugli hosting condivisi: nessun promemoria il giorno prima, nessuna scadenza automatica delle richieste in attesa. L'anonimizzazione dei dati vecchi parte all'apertura del pannello.
- La capienza conta le persone che **arrivano** in un orario, non quelle presenti in sala.
- Nell'anteprima dello staging i plugin non girano: il blocco lì non compare.
- L'informativa privacy del sito va aggiornata dal cliente (dati raccolti, conservazione).

## Sviluppo

```sh
cd editor && npm install && npm run build      # il pannello in plugin/public/editor/
php -d extension=sodium -d extension=zip tools/dev-install.php --site <copia del sito> --kris <kris-cms>
php -d auto_prepend_file=tools/dev-prepend.php -S 127.0.0.1:8765 -t <copia del sito>   # le email in file .eml
```

Release: `php <kris-cms>/tools/plugin-release.php --key … --changelog "…" --publish` dalla radice di questa repository.
