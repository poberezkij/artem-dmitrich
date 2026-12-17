// The bundled portrait stays visible until a fresh Mirror image has decoded.
;(() => {
  let portrait = document.querySelector('.soldier')
  const source = 'https://ava.gta5rp.com/avatars/0fa3aaaf54d0947fa237db6ea37d08e0.webp'
  const interval = 10 * 60 * 1000
  let loaded = -1
  let pending = false

  async function refresh() {
    const version = Math.floor(Date.now() / interval)
    if (document.hidden || pending || loaded === version) return
    pending = true
    try {
      // Share a cache key within each interval, bypassing the six-day CDN TTL.
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.referrerPolicy = 'no-referrer'
      image.src = source + '?v=' + version
      await image.decode()
      if (image.naturalHeight <= image.naturalWidth) return
      portrait.replaceWith(image)
      image.className = 'soldier'
      image.style.animation = 'none'
      image.alt = portrait.alt
      image.width = 512
      image.height = 1024
      portrait = image
      loaded = version
    } catch {
      // Keep the last working portrait and retry on the next check.
    } finally {
      pending = false
    }
  }

  window.addEventListener("load", refresh, {once:true})
  setInterval(refresh, interval)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', refresh)
})()
