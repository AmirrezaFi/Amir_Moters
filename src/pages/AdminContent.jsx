import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { useStore } from '../lib/store.jsx'
import { defaults } from '../lib/i18n.jsx'
import { inp, btn, ghost } from '../lib/ui.js'

export function ContentTab() {
  const { t } = usePrefs()
  const { data } = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data) })
  return data ? <ContentForm init={data} /> : <p>{t('loading')}</p>
}
function ContentForm({ init }) {
  const { t } = usePrefs(), qc = useQueryClient(), s = useStore()
  const [f, setF] = useState(init)
  const save = useMutation({ mutationFn: () => { const { labels, ...rest } = f; return api.patch('/settings', rest) }, onSuccess: () => { qc.invalidateQueries(); s.toast(t('saved')) } })
  const setB = (i, p) => setF({ ...f, banners: f.banners.map((b, j) => (j === i ? { ...b, ...p } : b)) })
  const pairs = [['heroTitle', 0], ['heroSub', 0], ['about', 1], ['contact', 1], ['faq', 1]]
  return (
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate() }}>
      {pairs.map(([k, area]) => ['Fa', 'En'].map(l => {
        const P = area ? 'textarea' : 'input'
        return <P key={k + l} rows="3" className={inp} dir={l === 'Fa' ? 'rtl' : 'ltr'} placeholder={k + l} aria-label={k + l} value={f[k + l] || ''} onChange={e => setF({ ...f, [k + l]: e.target.value })} />
      }))}
      <input className={inp} dir="ltr" placeholder="logoText" aria-label="logoText" value={f.logoText || ''} onChange={e => setF({ ...f, logoText: e.target.value })} />
      <p className="text-sm text-zinc-500">logo image</p>
      <ImageField folder="site" value={f.logoImage} onChange={v => setF({ ...f, logoImage: v })} />
      <label className="flex items-center gap-2 text-sm">accent <input type="color" value={f.accent || '#c9a24b'} onChange={e => setF({ ...f, accent: e.target.value })} /></label>
      <p className="text-sm text-zinc-500">hero slides (5–6 images, 1920×900)</p>
      <GalleryField folder="hero" value={f.heroSlides || []} onChange={v => setF({ ...f, heroSlides: v })} />
      <h3 className="font-semibold">Banners</h3>
      {f.banners.map((b, i) => (
        <div key={i} className="grid sm:grid-cols-3 gap-2 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <input className={inp} dir="ltr" aria-label="link" placeholder="/cars?brand=bmw" value={b.to} onChange={e => setB(i, { to: e.target.value })} />
          <input className={inp} aria-label="titleFa" placeholder="titleFa" value={b.titleFa} onChange={e => setB(i, { titleFa: e.target.value })} />
          <input className={inp} dir="ltr" aria-label="titleEn" placeholder="titleEn" value={b.titleEn} onChange={e => setB(i, { titleEn: e.target.value })} />
          <ImageField folder="banners" value={b.image} onChange={v => setB(i, { image: v })} />
          <button type="button" className={ghost} onClick={() => setF({ ...f, banners: f.banners.filter((_, j) => j !== i) })}>{t('delete')}</button>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="button" className={ghost} onClick={() => setF({ ...f, banners: [...f.banners, { to: '/cars', titleFa: '', titleEn: '', image: '' }] })}>{t('add')} banner</button>
        <button className={btn}>{t('save')}</button>
      </div>
    </form>
  )
}
export function Crud({ res, fields, label, img, idField }) {
  const { t } = usePrefs(), qc = useQueryClient()
  const { data = [] } = useQuery({ queryKey: ['crud', res], queryFn: () => api.get('/' + res).then(r => r.data) })
  const [f, setF] = useState(null)
  const done = () => { setF(null); qc.invalidateQueries() }
  const save = useMutation({
    mutationFn: ({ __new, ...x }) => {
      if (!__new) return api.put(`/${res}/${x.id}`, x)
      if (idField) x.id = (x.id || x.name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')
      return api.post('/' + res, x)
    }, onSuccess: done
  })
  const del = useMutation({ mutationFn: id => api.delete(`/${res}/${id}`), onSuccess: done })
  const blank = { __new: true, ...(res === 'testimonials' ? { rating: 5 } : {}) }
  return (
    <div>
      <button className={btn + ' mb-4'} onClick={() => setF(blank)}>{t('add')}</button>
      {f && <form className="grid sm:grid-cols-3 gap-2 mb-6 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800" onSubmit={e => { e.preventDefault(); save.mutate({ ...f, ...(f.rating ? { rating: Math.min(5, Math.max(1, +f.rating)) } : {}) }) }}>
        {idField && f.__new && <input className={inp} dir="ltr" placeholder="id (e.g. toyota)" aria-label="id" value={f.id || ''} onChange={e => setF({ ...f, id: e.target.value })} />}
        {fields.map(x => { const P = x.area ? 'textarea' : 'input'; return <P key={x.k} className={inp + (x.area ? ' sm:col-span-3' : '')} placeholder={x.k} aria-label={x.k} type={x.n ? 'number' : 'text'} value={f[x.k] ?? ''} onChange={e => setF({ ...f, [x.k]: e.target.value })} /> })}
        {img && <ImageField folder="brands" value={f.image} onChange={v => setF({ ...f, image: v })} />}
        <button className={btn}>{t('save')}</button><button type="button" className={ghost} onClick={() => setF(null)}>✕</button>
      </form>}
      {data.map(x => (
        <div key={x.id} className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 py-2 text-sm">
          <span dir="ltr">{label(x)}</span>
          <span className="space-x-2 rtl:space-x-reverse"><button className={ghost} onClick={() => setF(x)}>{t('edit')}</button><button className={ghost} onClick={() => confirm('?') && del.mutate(x.id)}>{t('delete')}</button></span>
        </div>
      ))}
    </div>
  )
}

export function LabelsTab() {
  const { t } = usePrefs()
  const { data } = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data) })
  return data ? <LabelsForm init={data} /> : <p>{t('loading')}</p>
}
function LabelsForm({ init }) {
  const { t } = usePrefs(), qc = useQueryClient(), s = useStore()
  const [labels, setL] = useState({ fa: { ...init.labels?.fa }, en: { ...init.labels?.en } })
  const [q, setQ] = useState('')
  const save = useMutation({ mutationFn: () => api.patch('/settings', { labels }), onSuccess: () => { qc.invalidateQueries(); s.toast(t('saved')) } })
  const set = (l, k, v) => { const n = { ...labels[l] }; v === defaults[l][k] || v === '' ? delete n[k] : (n[k] = v); setL({ ...labels, [l]: n }) }
  const lq = q.toLowerCase()
  const keys = Object.keys(defaults.fa).filter(k => !lq || k.toLowerCase().includes(lq) || defaults.fa[k].includes(q) || defaults.en[k]?.toLowerCase().includes(lq))
  return (
    <div className="space-y-2">
      <input className={inp} placeholder="search" aria-label="search" value={q} onChange={e => setQ(e.target.value)} />
      {keys.map(k => (
        <div key={k} className="grid sm:grid-cols-[120px_1fr_1fr] gap-2 items-center text-xs">
          <code className="text-zinc-500" dir="ltr">{k}</code>
          <input className={inp} aria-label={k + ' fa'} value={labels.fa[k] ?? defaults.fa[k] ?? ''} onChange={e => set('fa', k, e.target.value)} />
          <input className={inp} dir="ltr" aria-label={k + ' en'} value={labels.en[k] ?? defaults.en[k] ?? ''} onChange={e => set('en', k, e.target.value)} />
        </div>
      ))}
      <button className={btn} onClick={() => save.mutate()}>{t('save')}</button>
    </div>
  )
}

const compress = file => new Promise((res, rej) => {
  const img = new Image()
  img.onload = () => {
    const r = Math.min(1, 1200 / img.width), c = document.createElement('canvas')
    c.width = img.width * r; c.height = img.height * r
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    res(c.toDataURL('image/webp', 0.8)); URL.revokeObjectURL(img.src)
  }
  img.onerror = rej
  img.src = URL.createObjectURL(file)
})
// converts to WebP in the browser, the server saves it in public/images/<folder>/ and returns its path
const uploadFile = async (file, folder) => (await api.post('/upload', { dataUrl: await compress(file), folder, base: import.meta.env.BASE_URL })).data.url
const FAIL = 'آپلود نشد. سرور جدید را با npm run server اجرا کنید.'
export function ImageField({ value, onChange, folder = 'misc' }) {
  const [err, setErr] = useState('')
  const pick = async e => {
    const f = e.target.files[0]; if (!f) return
    setErr(''); try { onChange(await uploadFile(f, folder)) } catch { setErr(FAIL) }
  }
  return (
    <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
      {value && <img src={value} alt="" className="h-12 w-16 object-cover rounded" />}
      <input type="file" accept="image/*" onChange={pick} aria-label="image" className="text-xs" />
      {value && <button type="button" className={ghost} onClick={() => onChange('')}>✕</button>}
      {err && <span role="alert" className="text-red-500 text-xs">{err}</span>}
    </div>
  )
}
export function GalleryField({ value = [], onChange, folder = 'misc' }) {
  const [err, setErr] = useState('')
  const add = async e => {
    const files = [...e.target.files]; setErr('')
    try { const urls = []; for (const f of files) urls.push(await uploadFile(f, folder)); onChange([...value, ...urls]) } catch { setErr(FAIL) }
  }
  return (
    <div className="sm:col-span-3 flex flex-wrap items-center gap-2"><span className="text-xs">gallery</span>
      {value.map((u, i) => <span key={u} className="relative"><img src={u} alt="" className="h-12 w-16 object-cover rounded" />
        <button type="button" aria-label="remove" className="absolute -top-1 -end-1 bg-black text-white rounded-full w-4 h-4 text-[10px]" onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</button></span>)}
      <input type="file" multiple accept="image/*" onChange={add} aria-label="gallery" className="text-xs" />
      {err && <span role="alert" className="text-red-500 text-xs">{err}</span>}
    </div>
  )
}