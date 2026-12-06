import { useSearchParams } from 'react-router-dom'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { seo } from '../lib/seo.js'
import { inp } from '../lib/ui.js'
import CarCard from '../components/CarCard.jsx'
const LIMIT = 4
export default function Cars() {
  const { t, fmt, lang } = usePrefs()
  seo(`${t('cars')} | FARSI MOTORS`, t('heroSub'))
  const [sp, setSp] = useSearchParams()
  const brand = sp.get('brand') || '', type = sp.get('type') || '', sort = sp.get('sort') || 'new', term = sp.get('q') || '', from = sp.get('from') || '', model = sp.get('model') || ''
  const max = sp.get('max') || '20000', inStock = sp.get('stock') === '1'
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const brands = useQuery({ queryKey: ['brands'], queryFn: () => api.get('/brands').then(r => r.data) })
  const q = useInfiniteQuery({
    queryKey: ['cars', brand, type, sort, max, inStock, term, from, model, lang ],
    initialPageParam: 1,
        queryFn: async ({ pageParam }) => {
      const params = { price_lte: max }
      if (brand) params.brand = brand
      if (type) params.type = type
      if (inStock) params.stock_gte = 1
      if (from) params.year_gte = from
      if (model) params.model_like = model
      params._sort = sort === 'new' ? 'year' : sort === 'popular' ? 'sales' : 'price'
      params._order = sort === 'cheap' ? 'asc' : 'desc'
      if (term.trim()) {
        const words = term.toLowerCase().trim().split(/\s+/)
        const all = (await api.get('/cars', { params })).data.filter(c => {
          const hay = `${c.brand} ${c.model} ${c.year} ${c.type} ${t(c.type)}`.toLowerCase()
          return words.every(w => hay.includes(w))
        })
        return { items: all.slice((pageParam - 1) * LIMIT, pageParam * LIMIT), total: all.length, page: pageParam }
      }
      const r = await api.get('/cars', { params: { ...params, _page: pageParam, _limit: LIMIT } })
      return { items: r.data, total: Number(r.headers['x-total-count']), page: pageParam }
    },
    getNextPageParam: l => (l.page * LIMIT < l.total ? l.page + 1 : undefined)
  })
  const cars = q.data?.pages.flatMap(p => p.items) ?? []
  const Opt = ({ k, v, label }) => (
    <label className="flex items-center gap-2 py-1 cursor-pointer">
      <input type="radio" name={k} checked={(sp.get(k) || '') === v} onChange={() => set(k, v)} className="accent-[#c9a24b]" />{label}
    </label>
  )
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 grid lg:grid-cols-[240px_1fr] gap-8">
      <aside className="text-sm space-y-6">
        <div className="flex justify-between font-bold text-base"><span>{t('filters')}</span>
          <button onClick={() => setSp({})} className="text-gold text-sm">{t('clear')}</button></div>
        <div><h3 className="font-semibold mb-1">{t('brands')}</h3>
          <Opt k="brand" v="" label={t('all')} />
          {brands.data?.map(b => <Opt key={b.id} k="brand" v={b.id} label={b.name} />)}</div>
        <div><h3 className="font-semibold mb-1">{t('type')}</h3>
          <Opt k="type" v="" label={t('all')} />
          {['sedan', 'suv', 'coupe'].map(x => <Opt key={x} k="type" v={x} label={t(x)} />)}</div>
        <div><h3 className="font-semibold mb-1">{t('price')}: {fmt(max)}</h3>
          <input type="range" min="5000" max="20000" step="500" value={max} onChange={e => set('max', e.target.value)} className="w-full accent-[#c9a24b]" /></div>
        <div><h3 className="font-semibold mb-1">{t('modelFilter')}</h3><input className={inp} dir="ltr" aria-label={t('modelFilter')} value={model} onChange={e => set('model', e.target.value)} /></div>
        <div><h3 className="font-semibold mb-1">{t('fromYear')}</h3>
          <select className={inp} aria-label={t('fromYear')} value={from} onChange={e => set('from', e.target.value)}><option value="">{t('all')}</option>{[2020, 2021, 2022, 2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}</select></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={inStock} onChange={e => set('stock', e.target.checked ? '1' : '')} className="accent-[#c9a24b]" />{t('inStock')}</label>
      </aside>
      <section>
        <div className="flex gap-2 justify-between mb-4">
          <input type="search" className={inp + ' !w-64'} placeholder={t('search')} aria-label={t('search')} value={term} onChange={e => set('q', e.target.value)} />
          <select value={sort} onChange={e => set('sort', e.target.value)} aria-label={t('sort')} className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm">
            <option value="new">{t('newest')}</option><option value="popular">{t('popular')}</option><option value="cheap">{t('cheap')}</option><option value="pricey">{t('pricey')}</option>
          </select>
        </div>
        {q.isError && <p className="text-center text-red-500">{t('error')} <button onClick={() => q.refetch()} className="underline">{t('retry')}</button></p>}
        {q.isPending && <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{[...Array(LIMIT)].map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />)}</div>}
        {q.isSuccess && cars.length === 0 && <p className="text-center py-20 text-zinc-500">{t('empty')}</p>}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{cars.map(c => <CarCard key={c.id} car={c} />)}</div>
        {q.hasNextPage && <div className="text-center mt-8"><button disabled={q.isFetchingNextPage} onClick={() => q.fetchNextPage()} className="rounded-full border border-gold text-gold px-8 py-2 hover:bg-gold hover:text-black transition">{q.isFetchingNextPage ? t('loading') : t('loadMore')}</button></div>}
      </section>
    </div>
  )
}
