import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useCarsByIds } from '../lib/store.jsx'
import { seo } from '../lib/seo.js'
import { useSite } from '../lib/site.js'
import Hero from '../components/Hero.jsx'
import CarCard from '../components/CarCard.jsx'
const useCars = (key, qs) => useQuery({ queryKey: ['home', key], queryFn: () => api.get('/cars?' + qs).then(r => r.data) })
function Row({ title, cars }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <h2 className="text-2xl font-bold text-center mb-6">{title}</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cars ? cars.map(c => <CarCard key={c.id} car={c} />) : [...Array(4)].map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />)}
      </div>
    </section>
  )
}
export default function Home() {
  const { t, lang } = usePrefs(), { user } = useAuth(), { s, txt, ready } = useSite()
  seo('FARSI MOTORS | ' + txt('heroTitle', 'heroTitle'), txt('heroSub', 'heroSub'))
  const brands = useQuery({ queryKey: ['brands'], queryFn: () => api.get('/brands').then(r => r.data) })
  const featured = useCars('featured', 'popular=true&_limit=4')
  const newest = useCars('newest', '_sort=year,id&_order=desc,desc&_limit=4')
  const best = useCars('best', '_sort=sales&_order=desc&_limit=4')
  const reviews = useQuery({ queryKey: ['testimonials'], queryFn: () => api.get('/testimonials').then(r => r.data) })
  const recentIds = JSON.parse(localStorage.getItem('recent') || '[]').slice(0, 4)
  const recent = useCarsByIds(recentIds)
  const slides = !ready ? [] : s.heroSlides?.length ? s.heroSlides : s.heroImage ? [s.heroImage] : [1, 2, 3, 4, 5, 6].map(n => `/images/hero/${n}.jpg`)
  const services = [[, 'svc1'], [, 'svc2'], [, 'svc3'], [, 'svc4']]
  const banners = s.banners || []
  return (
    <>
      <Hero slides={slides} title={txt('heroTitle', 'heroTitle')} sub={txt('heroSub', 'heroSub')} cta={t('browse')} />
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-bold text-center mb-6">{t('brands')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.data?.map(b => (
            <Link key={b.id} to={`/cars?brand=${b.id}`} className="group text-center">
              <div className="relative aspect-square rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-8 border-zinc-200 dark:border-zinc-700 group-hover:border-gold transition overflow-hidden grid place-items-center text-zinc-400 text-xs">
                {b.name}
                <img src={b.image || `/images/brands/${b.id}.jpg`} alt={b.name} loading="lazy" onError={e => (e.currentTarget.style.display = 'none')} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <p className="mt-2 font-semibold" dir="ltr">{b.name}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8"><h2 className="text-2xl font-bold text-center mb-6">{t('types')}</h2>
        <div className="grid grid-cols-3 gap-4">{['sedan', 'suv', 'coupe'].map(x => <Link key={x} to={`/cars?type=${x}`} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 text-center font-semibold hover:border-gold hover:text-gold transition">{t(x)}</Link>)}</div></section>
      <Row title={t('featured')} cars={featured.data} />
      <section className="mx-auto max-w-7xl px-4 py-8 grid md:grid-cols-2 gap-4">
        {banners.map((b, i) => (
          <Link key={i} to={b.to || '/cars'} style={b.image ? { backgroundImage: `linear-gradient(#0008,#0008),url(${b.image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
            className="rounded-2xl bg-gradient-to-br from-amber-700 to-zinc-900 text-white p-10 min-h-40 flex flex-col justify-end hover:scale-[1.01] transition">
            <h3 className="text-2xl font-bold">{lang === 'fa' ? b.titleFa : b.titleEn}</h3><span className="text-gold mt-1">{t('shopNow')} →</span>
          </Link>
        ))}
      </section>
      <Row title={t('newest2')} cars={newest.data} />
      <Row title={t('bestsellers')} cars={best.data} />
      {user && recentIds.length > 0 && <Row title={t('recent')} cars={recent.data?.filter(c => recentIds.includes(c.id))} />}
      <section className="mx-auto max-w-3xl px-4 py-12 text-center"><h2 className="text-2xl font-bold">{t('aboutTitle')}</h2>
        <p className="mt-3 leading-8 text-zinc-600 dark:text-zinc-300">{txt('about', 'aboutText')}</p><Link to="/about" className="text-gold underline mt-3 inline-block">{t('more')}</Link></section>
      <section className="bg-zinc-100 dark:bg-zinc-900 py-12 px-4">
        <h2 className="text-2xl font-bold text-center mb-6">{t('services')}</h2>
        <div className="mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {services.map(([i, k]) => <div key={k} className="rounded-2xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"><div className="text-3xl">{i}</div><p className="mt-2 font-semibold text-sm">{t(k)}</p></div>)}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-bold text-center mb-6">{t('reviews')}</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {reviews.data?.map(r => (
            <figure key={r.id} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="text-gold" aria-label={`${r.rating}/5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
              <blockquote className="mt-2 text-sm leading-7">{lang === 'fa' ? r.textFa : r.textEn}</blockquote>
              <figcaption className="mt-3 font-semibold text-sm" dir="ltr">{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  )
}
