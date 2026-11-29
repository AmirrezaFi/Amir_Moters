import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { useStore } from '../lib/store.jsx'
import { btn, ghost, feats } from '../lib/ui.js'
import { seo } from '../lib/seo.js'
import CarCard from '../components/CarCard.jsx'
export default function CarDetail() {
  const { id } = useParams()
  const { t, fmt, lang } = usePrefs(), s = useStore(), [idx, setIdx] = useState(0)
  const { data: c, isPending, isError } = useQuery({ queryKey: ['car', id], queryFn: () => api.get(`/cars/${id}`).then(r => r.data) })
  const sim = useQuery({ queryKey: ['similar', c?.type, id], enabled: !!c, queryFn: () => api.get(`/cars?type=${c.type}&id_ne=${id}&_limit=4`).then(r => r.data) })
  useEffect(() => { setIdx(0); if (c) { const k = JSON.parse(localStorage.getItem('recent') || '[]'); localStorage.setItem('recent', JSON.stringify([c.id, ...k.filter(x => x !== c.id)].slice(0, 8))) } }, [c])
  if (isPending) return <div className="mx-auto max-w-5xl p-8"><div className="aspect-video rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" /></div>
  if (isError) return <p className="p-20 text-center">{t('notFound')}</p>
  const title = `${c.brand.toUpperCase()} ${c.model}`
  seo(`${title} | FARSI MOTORS`, `${title} ${c.year} - ${t(c.type)}`, c.image)
  const imgs = [c.image, ...(c.gallery || [])].filter(Boolean), fl = feats(c, lang)
  const share = async () => { await navigator.clipboard?.writeText(location.href); s.toast(t('copied')) }
  const rows = [['engine', c.engine], ['hp', `${c.hp} HP`], ['gearbox', t('auto')], ['fuel', c.consumption ? `${c.consumption} L/100km` : 'EV']]
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: title, image: imgs[0], offers: { '@type': 'Offer', priceCurrency: 'USD', price: c.price, availability: c.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-[4/3] rounded-2xl bg-zinc-100 dark:bg-zinc-800 grid place-items-center text-zinc-400" dir="ltr">
            {c.brand.toUpperCase()}
            {imgs[idx] && <img src={imgs[idx]} alt={title} onError={e => (e.currentTarget.style.display = 'none')} className="absolute inset-0 h-full w-full object-cover rounded-2xl" />}
          </div>
          {imgs.length > 1 && <div className="flex gap-2 mt-3 overflow-x-auto">{imgs.map((u, i) => <button key={i} aria-label={`${i + 1}`} onClick={() => setIdx(i)} className={'shrink-0 rounded-lg overflow-hidden border-2 ' + (i === idx ? 'border-gold' : 'border-transparent')}><img src={u} alt="" loading="lazy" className="h-16 w-20 object-cover" /></button>)}</div>}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold" dir="ltr">{title}</h1>
          <p className="text-zinc-500 mt-1">{c.year.toLocaleString(undefined, { useGrouping: false })} · {t(c.type)}</p>
          <p className="text-2xl font-bold text-gold mt-4">{fmt(c.price)}</p>
          {c.stock === 0 && <p className="text-red-500 mt-2">{t('soldOut')}</p>}
          <dl className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm my-6">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between py-2"><dt className="text-zinc-500">{t(k)}</dt><dd dir="ltr">{v}</dd></div>)}
          </dl>
          {fl.length > 0 && <><h2 className="font-semibold mb-2">{t('features')}</h2><ul className="flex flex-wrap gap-2 mb-6">{fl.map(x => <li key={x} className="rounded-full border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-xs">{x}</li>)}</ul></>}
          <div className="flex flex-wrap gap-2">
            <button className={btn} disabled={c.stock === 0} onClick={() => s.act('cart', c.id)}>{s.has('cart', c.id) ? t('inCart') : t('addToCart')}</button>
            <button className={ghost} onClick={() => s.act('wish', c.id)}>{s.has('wish', c.id) ? '♥' : '♡'} {t('wishlist')}</button>
            <button className={ghost} onClick={() => s.act('cmp', c.id)}>⇄ {t('compare')}</button>
            <button className={ghost} onClick={share}>{t('share')}</button>
          </div>
        </div>
      </div>
      {sim.data?.length > 0 && <><h2 className="text-xl font-bold mt-12 mb-4">{t('similar')}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{sim.data.map(x => <CarCard key={x.id} car={x} />)}</div></>}
    </div>
  )
}
