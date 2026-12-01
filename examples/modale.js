// Esempio: apre e chiude la finestra con il modulo; la chiude da sola qualche secondo dopo la prenotazione.
document.addEventListener('click', (e) => {
  const dialog = document.getElementById('booking-dialog')
  if (!dialog) return
  if (e.target.closest('[data-open-booking]')) dialog.showModal()
  if (e.target.closest('[data-close-booking]')) dialog.close()
})
document.addEventListener('kris-booking:booked', () => {
  setTimeout(() => document.getElementById('booking-dialog')?.close(), 4000)
})
