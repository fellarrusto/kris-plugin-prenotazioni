/*
 * Prenotazioni (plugin di Kris): il modulo sul sito.
 *
 * window.KrisBooking.client(opzioni) → { config, days, slots, book, lookup, cancel }: le chiamate
 * agli endpoint, per chi scrive la propria interfaccia.
 * window.KrisBooking.mount(elemento): collega un modulo scritto nel tema con gli attributi
 * data-kris-booking (modulo) o data-kris-booking-manage (pagina per annullare). Lo fa da solo
 * al caricamento per tutti quelli nella pagina. Chi arriva dal link di un'email su una pagina che
 * ha solo il modulo vede la sua prenotazione in una finestra.
 *
 * Eventi su document e sull'elemento: kris-booking:ready, :days, :slots, :booked, :cancelled, :error.
 * Nessun cookie, nessun gestore inline.
 */
(function () {
  'use strict';
  if (window.KrisBooking) return;

  // La cartella del sito: lo script sta in assets/plugins/prenotazioni/
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? new URL('../../../', me).href : new URL('./', location.href).href;
  var NAMES = ['config', 'giorni', 'slot', 'prenota', 'dettaglio', 'annulla'];

  function endpointUrl(name, endpoints) {
    var rel = (endpoints && endpoints[name]) || 'index.php?kris_plugin=prenotazioni&endpoint=' + name;
    return new URL(rel, BASE);
  }

  function client(opts) {
    opts = opts || {};
    var lang = opts.lang || document.documentElement.lang || 'it';
    function call(name, method, params, body) {
      var url = endpointUrl(name, opts.endpoints);
      url.searchParams.set('lang', lang);
      Object.keys(params || {}).forEach(function (k) { url.searchParams.set(k, params[k]); });
      var init = { method: method, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
      if (body) {
        init.headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(Object.assign({ lang: lang }, body));
      }
      return fetch(url.href, init).then(function (r) {
        return r.json().catch(function () { return { ok: false }; }).then(function (data) {
          data = data || {};
          data.httpStatus = r.status;
          if (!r.ok) {
            var err = new Error(data.error || 'HTTP ' + r.status);
            err.data = data;
            err.status = r.status;
            throw err;
          }
          return data;
        });
      });
    }
    return {
      lang: lang,
      config: function () { return call('config', 'GET'); },
      days: function (month, people) { return call('giorni', 'GET', { mese: month, persone: people }); },
      slots: function (date, people) { return call('slot', 'GET', { data: date, persone: people }); },
      book: function (data) { return call('prenota', 'POST', null, data); },
      lookup: function (token) { return call('dettaglio', 'GET', { t: token }); },
      cancel: function (token) { return call('annulla', 'POST', null, { t: token }); },
      review: function (token) { return call('richiesta', 'POST', null, { t: token }); },
      decide: function (token, decision, reason) { return call('decidi', 'POST', null, { t: token, decisione: decision, motivo: reason || '' }); }
    };
  }

  function emit(el, name, detail) {
    var ev = { detail: detail, bubbles: true };
    el.dispatchEvent(new CustomEvent('kris-booking:' + name, ev));
  }

  function q(root, sel) { return root.querySelector(sel); }
  function qa(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function field(root, name) { return q(root, '[data-kb-field="' + name + '"]'); }
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseOpts(attr) {
    try { return JSON.parse(attr || '{}') || {}; } catch (e) { return {}; }
  }

  function button(cls, label, run) {
    var b = make('button', 'kb-button ' + cls, label);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  }
  /** Una finestra vuota, gia' aperta; chiudendola sparisce. */
  function popup(label) {
    var d = make('dialog', 'kb-dialog');
    d.setAttribute('aria-label', label);
    d.box = d.appendChild(make('section', 'kb'));
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    d.showModal();
    return d;
  }

  // --- il modulo ----------------------------------------------------------------

  function mountForm(root) {
    var opts = parseOpts(root.getAttribute('data-kris-booking'));
    var api = client(opts);
    var state = { cfg: null, people: 0, month: '', date: '', time: '', days: {}, busy: false };
    var cal = q(root, '[data-kb-calendar]');
    var slotsBox = q(root, '[data-kb-slots]');
    var slotTpl = slotsBox && q(slotsBox, 'template');
    var details = q(root, '[data-kb-details]');
    var done = q(root, '[data-kb-done]');
    var submit = q(root, '[data-kb-submit]');
    var peopleEl = field(root, 'persone');
    var dateEl = field(root, 'data');
    var ui = {};

    function setError(name, msg) {
      // [data-kb-error="campo"] per un campo, [data-kb-error] senza valore per il resto
      var el = qa(root, '[data-kb-error]').filter(function (e) { return e.getAttribute('data-kb-error') === (name || ''); })[0];
      if (el) el.textContent = msg || '';
      var input = name && field(root, name);
      if (input) {
        if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      }
    }
    function clearErrors() { qa(root, '[data-kb-error]').forEach(function (e) { e.textContent = ''; }); qa(root, '[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); }); }
    function fail(e) {
      setError('', (e && e.data && e.data.error) || ui.error || 'Error');
      emit(root, 'error', { error: e });
    }

    function readPeople() {
      var n = parseInt(peopleEl ? peopleEl.value : state.cfg.min_people, 10);
      if (isNaN(n)) n = state.cfg.min_people;
      return Math.max(state.cfg.min_people, Math.min(state.cfg.max_people, n));
    }

    function fillPeople() {
      if (!peopleEl || peopleEl.tagName !== 'SELECT' || peopleEl.options.length) return;
      for (var i = state.cfg.min_people; i <= state.cfg.max_people; i++) {
        var o = make('option', '', String(i));
        o.value = String(i);
        if (i === Math.min(2, state.cfg.max_people) && i >= state.cfg.min_people) o.selected = true;
        peopleEl.appendChild(o);
      }
    }

    // Calendario del mese, disegnato dallo script dentro [data-kb-calendar]
    function renderCalendar() {
      if (!cal) return;
      var first = new Date(state.month + '-01T00:00:00');
      var months = ui.months || [];
      cal.textContent = '';
      var head = make('div', 'kb-cal-head');
      var prev = make('button', 'kb-cal-nav', '‹');
      prev.type = 'button';
      prev.setAttribute('aria-label', ui.prev || 'Previous');
      var next = make('button', 'kb-cal-nav', '›');
      next.type = 'button';
      next.setAttribute('aria-label', ui.next || 'Next');
      var title = make('p', 'kb-cal-title', (months[first.getMonth()] || '') + ' ' + first.getFullYear());
      title.setAttribute('aria-live', 'polite');
      prev.disabled = state.month <= state.cfg.today.slice(0, 7);
      next.disabled = state.month >= state.cfg.last_day.slice(0, 7);
      prev.addEventListener('click', function () { shiftMonth(-1); });
      next.addEventListener('click', function () { shiftMonth(1); });
      head.appendChild(prev); head.appendChild(title); head.appendChild(next);
      cal.appendChild(head);
      var grid = make('div', 'kb-cal-grid');
      grid.setAttribute('role', 'grid');
      (ui.week || []).forEach(function (w) { var h = make('span', 'kb-cal-wd', w); h.setAttribute('aria-hidden', 'true'); grid.appendChild(h); });
      var offset = (first.getDay() + 6) % 7;
      for (var i = 0; i < offset; i++) grid.appendChild(make('span', 'kb-cal-empty'));
      var d = new Date(first);
      while (d.getMonth() === first.getMonth()) {
        var key = ymd(d);
        var info = state.days[key] || { state: 'closed' };
        var b = make('button', 'kb-cal-day is-' + info.state, String(d.getDate()));
        b.type = 'button';
        b.setAttribute('data-date', key);
        b.disabled = info.state !== 'available';
        b.setAttribute('aria-pressed', key === state.date ? 'true' : 'false');
        b.setAttribute('aria-label', d.getDate() + ' ' + (months[d.getMonth()] || '') + (info.message ? ', ' + info.message : ''));
        if (info.message) b.title = info.message;
        b.addEventListener('click', onDay);
        grid.appendChild(b);
        d.setDate(d.getDate() + 1);
      }
      grid.addEventListener('keydown', onGridKey);
      cal.appendChild(grid);
    }

    function onGridKey(e) {
      var moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(e.key in moves)) return;
      var all = qa(cal, '.kb-cal-day');
      var i = all.indexOf(document.activeElement);
      if (i < 0) return;
      for (var j = i + moves[e.key]; j >= 0 && j < all.length; j += moves[e.key]) {
        if (!all[j].disabled) { all[j].focus(); e.preventDefault(); return; }
      }
    }

    function shiftMonth(n) {
      var d = new Date(state.month + '-01T00:00:00');
      d.setMonth(d.getMonth() + n);
      loadMonth(ymd(d).slice(0, 7));
    }

    function loadMonth(month) {
      state.month = month;
      return api.days(month, state.people).then(function (r) {
        state.days = {};
        (r.days || []).forEach(function (x) { state.days[x.date] = x; });
        renderCalendar();
        emit(root, 'days', r);
        return r;
      }).catch(fail);
    }

    function onDay(e) {
      selectDay(e.currentTarget.getAttribute('data-date'));
    }

    function selectDay(date) {
      state.date = date;
      state.time = '';
      if (cal) qa(cal, '.kb-cal-day').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-date') === date ? 'true' : 'false'); });
      showDetails(false);
      if (slotsBox) { slotsBox.textContent = ''; slotsBox.appendChild(make('p', 'kb-hint', ui.loading)); }
      return api.slots(date, state.people).then(renderSlots).catch(fail);
    }

    function renderSlots(r) {
      if (!slotsBox) return;
      slotsBox.textContent = '';
      if (slotTpl) slotsBox.appendChild(slotTpl);
      var list = (r.slots || []).filter(function (s) { return s.available; });
      if (!list.length) slotsBox.appendChild(make('p', 'kb-hint', r.message || ui.no_slots));
      list.forEach(function (s) {
        var b;
        if (slotTpl) {
          b = slotTpl.content.firstElementChild.cloneNode(true);
          var t = q(b, '[data-kb-slot-time]') || b;
          t.textContent = s.time;
          var few = q(b, '[data-kb-slot-few]');
          if (few) few.hidden = !s.few;
        } else {
          b = make('button', 'kb-slot', s.time);
          if (s.few) b.appendChild(make('span', 'kb-slot-few', ui.few));
        }
        b.type = 'button';
        b.setAttribute('data-kb-slot', s.time);
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { selectTime(s.time); });
        slotsBox.appendChild(b);
      });
      emit(root, 'slots', r);
    }

    function selectTime(time) {
      state.time = time;
      setError('ora', '');
      qa(slotsBox, '[data-kb-slot]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-kb-slot') === time ? 'true' : 'false'); });
      showDetails(true);
    }

    function showDetails(on) {
      if (details) details.hidden = !on;
      var sum = q(root, '[data-kb-summary]');
      if (sum && on) {
        var d = new Date(state.date + 'T00:00:00');
        sum.textContent = d.getDate() + ' ' + (ui.months[d.getMonth()] || '') + ' · ' + state.time + ' · ' + state.people + ' ' + ui.people_n;
      }
    }

    function value(name) {
      var el = field(root, name);
      if (!el) return '';
      if (el.type === 'checkbox') return el.checked;
      return el.value;
    }

    function onSubmit(e) {
      e.preventDefault();
      if (state.busy) return;
      clearErrors();
      var date = dateEl ? dateEl.value : state.date;
      if (!date || !state.time) { setError('ora', ui.pick_day); return; }
      var data = {
        persone: state.people, data: date, ora: state.time,
        nome: value('nome'), cognome: value('cognome'), telefono: value('telefono'), email: value('email'),
        note: value('note'), condizioni: value('condizioni'), sito_web: value('sito_web'),
        kris_form_token: value('kris_form_token') || (state.cfg && state.cfg.form_token)
      };
      state.busy = true;
      var label = submit ? submit.textContent : '';
      if (submit) { submit.disabled = true; submit.textContent = ui.sending; }
      api.book(data).then(function (r) {
        showDone(r);
        emit(root, 'booked', r);
      }).catch(function (err) {
        var d = err.data || {};
        if (d.errors) {
          Object.keys(d.errors).forEach(function (k) { setError(k, d.errors[k]); });
          var firstBad = q(root, '[aria-invalid="true"]');
          if (firstBad) firstBad.focus();
        } else if (err.status === 409 && d.slots) {
          // L'orario si è riempito: si torna agli orari senza perdere i dati
          renderSlots(d.slots);
          showDetails(false);
          setError('ora', d.error);
        } else if (err.status === 403 && state.cfg) {
          // Gettone scaduto: se ne prende uno nuovo e si riprova una volta
          return api.config().then(function (c) {
            state.cfg.form_token = c.form_token;
            var tok = field(root, 'kris_form_token');
            if (tok) tok.value = c.form_token;
            data.kris_form_token = c.form_token;
            return api.book(data).then(function (r) { showDone(r); emit(root, 'booked', r); });
          }).catch(fail);
        } else {
          fail(err);
        }
      }).then(function () {
        state.busy = false;
        if (submit) { submit.disabled = false; submit.textContent = label; }
      });
    }

    function showDone(r) {
      if (!done) return;
      qa(root, ':scope > :not([data-kb-done]):not(link):not(script)').forEach(function (n) { n.hidden = true; });
      done.hidden = false;
      var outs = qa(done, '[data-kb-out]');
      var values = {
        title: r.status === 'pending' ? ui.done_pending : ui.done_confirmed,
        text: r.status === 'pending' ? ui.done_pending_text : ui.done_confirmed_text,
        code: r.code, date: r.summary && r.summary.date_label, time: r.summary && r.summary.time, people: r.summary && r.summary.people
      };
      if (outs.length) {
        outs.forEach(function (o) { o.textContent = values[o.getAttribute('data-kb-out')] || ''; });
      } else {
        done.textContent = '';
        done.appendChild(make('h3', 'kb-done-title', values.title));
        if (r.summary) done.appendChild(make('p', 'kb-done-when', values.date + ' · ' + values.time + ' · ' + values.people + ' ' + ui.people_n));
        if (r.code) done.appendChild(make('p', 'kb-done-code', ui.code + ': ' + r.code));
        done.appendChild(make('p', 'kb-done-text', values.text));
      }
      done.focus();
    }

    api.config().then(function (cfg) {
      state.cfg = cfg;
      ui = cfg.ui || {};
      var tok = field(root, 'kris_form_token');
      if (tok && !tok.value) tok.value = cfg.form_token;
      fillPeople();
      state.people = readPeople();
      if (peopleEl) {
        peopleEl.addEventListener('change', function () {
          state.people = readPeople();
          loadMonth(state.month || cfg.today.slice(0, 7)).then(function () {
            if (state.date && state.days[state.date] && state.days[state.date].state === 'available') selectDay(state.date);
            else { state.date = ''; showDetails(false); if (slotsBox) { slotsBox.textContent = ''; slotsBox.appendChild(make('p', 'kb-hint', ui.pick_day)); } }
          });
        });
      }
      if (dateEl) {
        dateEl.min = cfg.today;
        dateEl.max = cfg.last_day;
        dateEl.addEventListener('change', function () { if (dateEl.value) selectDay(dateEl.value); });
      }
      root.addEventListener('submit', onSubmit);
      emit(root, 'ready', cfg);
      return loadMonth(cfg.today.slice(0, 7));
    }).catch(fail);

    return { client: api, selectDay: selectDay, selectTime: selectTime };
  }

  // --- la pagina per annullare ------------------------------------------------------

  function mountManage(root) {
    var opts = parseOpts(root.getAttribute('data-kris-booking-manage'));
    var api = client(opts);
    var out = q(root, '[data-kb-manage-out]');
    var btn = q(root, '[data-kb-cancel]');
    var err = qa(root, '[data-kb-error]')[0];
    var token = new URLSearchParams(location.search).get('t') || '';
    var ui = {};

    function render(d) {
      var outs = qa(root, '[data-kb-out]');
      var values = { name: d.name, date: d.date_label, time: d.time, people: d.people, code: d.code, until: d.cancel_until, message: d.notice || d.message, phone: d.business_phone };
      if (outs.length) {
        outs.forEach(function (o) { o.textContent = values[o.getAttribute('data-kb-out')] != null ? values[o.getAttribute('data-kb-out')] : ''; });
      } else if (out) {
        out.textContent = '';
        out.appendChild(make('p', 'kb-done-when', d.date_label + ' · ' + d.time + ' · ' + d.people + ' ' + (ui.people_n || '')));
        out.appendChild(make('p', 'kb-done-code', (ui.code || '') + ': ' + d.code));
        if (d.state === 'active') out.appendChild(make('p', 'kb-muted', (ui.cancel_until || '') + ' ' + d.cancel_until));
        if (values.message) out.appendChild(make('p', 'kb-notice', values.message));
        if (d.state !== 'active' && d.business_phone) out.appendChild(make('p', 'kb-muted', (ui.call || '') + ': ' + d.business_phone));
      }
      if (btn) btn.hidden = d.state !== 'active';
    }
    function fail(e) {
      if (err) err.textContent = (e && e.data && e.data.error) || ui.error || 'Error';
      if (out) out.textContent = '';
      if (btn) btn.hidden = true;
      emit(root, 'error', { error: e });
    }

    api.config().then(function (cfg) {
      ui = cfg.ui || {};
      if (!token) return fail({ data: { error: null } });
      return api.lookup(token).then(render);
    }).catch(fail);

    function cancel() {
      btn.disabled = true;
      api.cancel(token).then(function (d) { render(d); emit(root, 'cancelled', d); }).catch(function (e) {
        if (e.data && e.data.state) render(e.data);
        if (err) err.textContent = (e.data && e.data.error) || ui.error;
      }).then(function () { btn.disabled = false; });
    }
    // Si annulla solo dopo una conferma, anche con il markup del tema
    if (btn) btn.addEventListener('click', function () {
      var d = popup(ui.cancel_ask);
      var row = make('div', 'kb-review-actions');
      d.box.appendChild(make('h2', 'kb-title', ui.cancel_ask));
      d.box.appendChild(make('p', 'kb-muted', ui.cancel_ask_text));
      row.appendChild(button('kb-button-plain', ui.cancel_keep, function () { d.close(); }));
      row.appendChild(button('kb-button-danger', ui.cancel_yes, function () { d.close(); cancel(); }));
      d.box.appendChild(row);
    });
    return { client: api };
  }

  // --- approvare o annullare dall'email di chi gestisce (stessa pagina, #kb-accetta=..., #kb-rifiuta=..., #kb-annulla=...) ---

  var review = /^#kb-(accetta|rifiuta|annulla)=([A-Za-z0-9_-]+)$/.exec(location.hash);
  // Il gettone non resta nell'indirizzo della pagina
  if (review) history.replaceState(null, '', location.pathname + location.search);

  function mountReview(root) {
    var api = client(parseOpts(root.getAttribute('data-kris-booking-manage')));
    var token = review[2];
    // Via il contenuto per i clienti, restano stile e script
    Array.prototype.slice.call(root.childNodes).forEach(function (n) {
      if (!/^(LINK|STYLE|SCRIPT)$/.test(n.nodeName)) root.removeChild(n);
    });
    var box = root.appendChild(make('div', 'kb-review'));
    function add(node) { return box.appendChild(node); }
    function finish(text) {
      box.textContent = '';
      var p = add(make('p', 'kb-notice', text));
      p.setAttribute('role', 'status');
    }
    function failed(e) { finish((e && e.data && e.data.error) || 'Qualcosa non ha funzionato. Riapri il link dall\'email.'); }

    // no: si sta rifiutando la richiesta, o annullando la prenotazione gia' confermata
    function show(d, no) {
      var confirmed = d.status === 'confirmed';
      box.textContent = '';
      add(make('h2', 'kb-title', confirmed ? (no ? 'Annulla la prenotazione' : 'Prenotazione confermata') : (no ? 'Rifiuta la richiesta' : 'Richiesta da approvare')));
      add(make('p', 'kb-done-when', d.name + ' \u00b7 ' + d.people + (d.people === 1 ? ' persona' : ' persone')));
      add(make('p', '', d.when));
      if (d.notes) add(make('p', 'kb-muted', d.notes));
      var select;
      if (no) {
        var label = add(make('label', 'kb-row'));
        label.appendChild(make('span', 'kb-label', 'Motivo (lo legge il cliente nell\'email)'));
        select = label.appendChild(make('select', 'kb-input'));
        d.reasons.concat('').forEach(function (r) {
          var o = select.appendChild(make('option', '', r || 'Nessun motivo'));
          o.value = r;
        });
      }
      function send(decision) {
        qa(box, 'button').forEach(function (b) { b.disabled = true; });
        api.decide(token, decision, select && select.value).then(function (r) { finish(r.message); }).catch(failed);
      }
      var row = add(make('div', 'kb-review-actions'));
      if (no) {
        row.appendChild(button('kb-button-danger', (confirmed ? 'Annulla' : 'Rifiuta') + ' e avvisa il cliente', function () { send(confirmed ? 'annulla' : 'rifiuta'); }));
        row.appendChild(button('kb-button-plain', 'Indietro', function () { show(d, false); }));
      } else {
        if (!confirmed) row.appendChild(button('', 'Accetta', function () { send('accetta'); }));
        row.appendChild(button('kb-button-plain', confirmed ? 'Annulla la prenotazione\u2026' : 'Rifiuta\u2026', function () { show(d, true); }));
      }
    }

    api.review(token).then(function (d) { show(d, review[1] === (d.status === 'confirmed' ? 'annulla' : 'rifiuta')); }).catch(failed);
    return { client: api };
  }

  function mount(el) {
    if (!el || el.__krisBooking) return el && el.__krisBooking;
    el.__krisBooking = el.hasAttribute('data-kris-booking-manage') ? (review ? mountReview(el) : mountManage(el)) : mountForm(el);
    return el.__krisBooking;
  }

  /** Dal link di un'email su una pagina senza il blocco di gestione: la stessa cosa in una finestra. */
  function openFromEmail() {
    var form = q(document, '[data-kris-booking]');
    var fromLink = review || /^[A-Za-z0-9_-]{32}$/.test(new URLSearchParams(location.search).get('t') || '');
    if (!form || !fromLink || q(document, '[data-kris-booking-manage]')) return;
    client(parseOpts(form.getAttribute('data-kris-booking'))).config().then(function (cfg) {
      var ui = cfg.ui || {};
      var d = popup(ui.manage_title);
      var root = make('div', 'kb kb-manage');
      root.setAttribute('data-kris-booking-manage', form.getAttribute('data-kris-booking'));
      root.appendChild(make('h2', 'kb-title', ui.manage_title));
      root.appendChild(make('div')).setAttribute('data-kb-manage-out', '');
      var err = root.appendChild(make('p', 'kb-error'));
      err.setAttribute('data-kb-error', '');
      err.setAttribute('role', 'alert');
      var btn = root.appendChild(make('button', 'kb-button kb-button-danger', ui.cancel));
      btn.type = 'button';
      btn.hidden = true;
      btn.setAttribute('data-kb-cancel', '');
      d.box.appendChild(root);
      d.box.appendChild(button('kb-button-plain', review ? 'Chiudi' : ui.close, function () { d.close(); }));
      mount(root);
    });
  }

  function mountAll() {
    openFromEmail();
    qa(document, '[data-kris-booking], [data-kris-booking-manage]').forEach(mount);
  }

  window.KrisBooking = { client: client, mount: mount, endpoints: NAMES };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();
})();
