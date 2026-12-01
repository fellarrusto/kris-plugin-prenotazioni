// Esempio: procedura a passi con KrisBooking.client(). Nessun gestore inline, nessun cookie.
window.addEventListener('load', async () => {
  const root = document.getElementById('prenota-passi')
  if (!root || !window.KrisBooking) return
  const kb = KrisBooking.client({ lang: document.documentElement.lang })
  const cfg = await kb.config()
  const $ = (s) => root.querySelector(s)
  const state = { time: '' }
  const show = (n) => root.querySelectorAll('[data-step]').forEach((el) => (el.hidden = el.dataset.step !== String(n)))

  $('[name=persone]').min = cfg.min_people
  $('[name=persone]').max = cfg.max_people
  $('[name=data]').min = cfg.today
  $('[name=data]').max = cfg.last_day
  $('[data-terms-label]').textContent = cfg.terms_label
  $('[data-terms]').innerHTML = cfg.terms_html // HTML già filtrato dal server

  async function times() {
    const date = $('[name=data]').value
    const box = $('[data-times]')
    box.textContent = ''
    if (!date) return
    const day = await kb.slots(date, $('[name=persone]').value)
    for (const s of day.slots.filter((x) => x.available)) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = s.time
      b.addEventListener('click', () => {
        state.time = s.time
        $('[data-when]').textContent = `${date} · ${s.time} · ${$('[name=persone]').value}`
        show(2)
      })
      box.appendChild(b)
    }
    if (!box.children.length) box.textContent = day.message || cfg.ui.no_slots
  }
  $('[name=data]').addEventListener('change', times)
  $('[name=persone]').addEventListener('change', times)
  $('[data-back]').addEventListener('click', () => show(1))

  $('form[data-step]').addEventListener('submit', async (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    try {
      const r = await kb.book({
        ...Object.fromEntries(f),
        condizioni: f.has('condizioni'),
        persone: $('[name=persone]').value,
        data: $('[name=data]').value,
        ora: state.time,
        kris_form_token: cfg.form_token,
      })
      $('[data-done]').textContent = `${r.summary.date_label}, ${r.summary.time}. Codice ${r.code}.`
      show(3)
    } catch (err) {
      const d = err.data || {}
      $('[data-error]').textContent = d.errors ? Object.values(d.errors).join(' ') : d.error || cfg.ui.error
      if (err.status === 409) {
        show(1)
        times()
      }
    }
  })
})
