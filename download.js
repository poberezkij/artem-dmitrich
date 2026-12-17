// Load the PDF engine only when needed. The href remains usable without JS.
;(() => {
  const button = document.querySelector('.pdf')
  const label = button.querySelector('span')
  let busy = false
  let reset
  button.addEventListener('click', async event => {
    if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (busy) return
    busy = true
    clearTimeout(reset)
    button.setAttribute('aria-busy','true')
    label.textContent = 'Готовим PDF…'
    try {
      const {buildPDF} = await import('./pdf/create.js?v=11')
      const pdf = await buildPDF()
      pdf.save(button.download || 'Artem-Dmitrich.pdf')
      label.textContent = 'Скачать PDF'
    } catch (error) {
      console.error('PDF export failed', error)
      label.textContent = 'Повторить'
      reset = setTimeout(() => label.textContent = 'Скачать PDF', 5000)
      if (confirm('Не удалось создать PDF. Скачать сохранённую версию? Она может отличаться от сайта.')) {
        const link = document.createElement('a')
        link.href = button.href
        link.download = ''
        link.click()
      }
    } finally {
      busy = false
      button.removeAttribute('aria-busy')
    }
  })
})()
