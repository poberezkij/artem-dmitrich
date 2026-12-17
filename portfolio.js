const gallery = document.querySelector('#gallery dialog')
for (const tile of document.querySelectorAll('.tile')) {
  tile.onclick = () => {
    gallery.querySelector('.illustration')?.remove()
    const preview = tile.querySelector('.illustration').cloneNode(true)
    if (preview.firstElementChild.tagName === 'IMG') preview.firstElementChild.loading = 'eager'
    gallery.prepend(preview)
    gallery.querySelector('h3').textContent = tile.querySelector('strong').textContent
    gallery.querySelector('p').textContent = tile.dataset.note
    gallery.showModal()
  }
}
gallery.querySelector('.dismiss').onclick = () => gallery.close()
gallery.onclick = event => {
  if (event.target !== gallery) return
  const {left,right,top,bottom} = gallery.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) gallery.close()
}

const discord = document.querySelector('#discord')
let resetCopy
discord.onclick = async () => {
  const name = discord.querySelector('strong').textContent
  const label = discord.lastElementChild
  try {
    await navigator.clipboard.writeText(name)
    label.textContent = 'Скопировано'
    clearTimeout(resetCopy)
    resetCopy = setTimeout(() => label.textContent = 'Скопировать', 2200)
  } catch {
    window.prompt('Имя в Discord',name)
  }
}

// Preserve the final numbers for screen readers and reserve their full width.
;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || !window.IntersectionObserver) return

  const stats = document.querySelector('.stats')
  const sections = document.querySelectorAll('#career, #admin, #gallery, #contacts')
  const format = new Intl.NumberFormat('ru-RU')
  const animations = new Set()

  function countUp() {
    const counters = Array.from(stats.querySelectorAll('b'), node => {
      const value = Number(node.textContent.replace(/\D/g,''))
      const suffix = node.textContent.endsWith('+') ? '+' : ''
      const frame = document.createElement('span')
      frame.setAttribute('aria-hidden','true')
      node.classList.add('counting')
      node.append(frame)
      return {node, frame, value, suffix}
    })
    const start = performance.now()
    function draw(now) {
      const progress = Math.min(1, Math.max(0, (now-start)/1250))
      for (const {node, frame, value, suffix} of counters) {
        if (progress === 1 || reduced.matches) {
          frame.remove()
          node.classList.remove('counting')
        } else {
          frame.textContent = format.format(Math.round(value * (1-(1-progress)**3))) + suffix
        }
      }
      if (progress < 1 && !reduced.matches) requestAnimationFrame(draw)
    }
    draw(start)
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      if (entry.target === stats) {
        countUp()
      } else {
        const animation = entry.target.animate([
          {opacity:0,transform:'translateY(18px)'},
          {opacity:1,transform:'translateY(0)'}
        ], {duration:560,easing:'cubic-bezier(.2,.7,.25,1)'})
        animations.add(animation)
        animation.onfinish = () => animations.delete(animation)
      }
    }
  })
  observer.observe(stats)
  sections.forEach(section => observer.observe(section))
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return
    observer.disconnect()
    animations.forEach(animation => animation.cancel())
    animations.clear()
  })
})()
