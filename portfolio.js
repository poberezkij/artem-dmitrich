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
