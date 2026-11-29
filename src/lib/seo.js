export function seo(title, desc, image) {
  document.title = title
  const m = (k, v, a = 'name') => {
    let e = document.head.querySelector(`meta[${a}="${k}"]`)
    if (!e) { e = document.createElement('meta'); e.setAttribute(a, k); document.head.appendChild(e) }
    e.setAttribute('content', v)
  }
  m('description', desc); m('og:title', title, 'property'); m('og:description', desc, 'property')
  if (image) m('og:image', location.origin + image, 'property')
  let l = document.head.querySelector('link[rel=canonical]')
  if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l) }
  l.href = location.origin + location.pathname
}
