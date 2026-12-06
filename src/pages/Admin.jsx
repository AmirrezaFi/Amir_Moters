import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { GalleryField, LabelsTab, ContentTab, Crud, ImageField } from './AdminContent.jsx'
import { inp, btn, ghost } from '../lib/ui.js'
const blank = { brand: 'bmw', model: '', year: 2024, price: 10000, type: 'sedan', stock: 1, engine: '', hp: 300, gearbox: 'auto', consumption: 10, popular: false, image: '' }
const useList = p => useQuery({ queryKey: ['admin', p], queryFn: () => api.get('/' + p).then(r => r.data) })
export default function Admin() {
  const { t, fmt } = usePrefs(), qc = useQueryClient()
  const [tab, setTab] = useState('stats'), [form, setForm] = useState(null)
  const cars = useList('cars'), orders = useList('orders'), users = useList('users'), brands = useList('brands')
  const refresh = () => qc.invalidateQueries()
  const save = useMutation({
    mutationFn: f => { const b = { ...f, year: +f.year, price: +f.price, stock: +f.stock, hp: +f.hp, consumption: +f.consumption }; return f.id ? api.put(`/cars/${f.id}`, b) : api.post('/cars', b) },
    onSuccess: () => { setForm(null); refresh() }
  })
  const del = useMutation({ mutationFn: id => api.delete(`/cars/${id}`), onSuccess: refresh })
  const delRow = useMutation({ mutationFn: ({ res, id }) => api.delete(`/${res}/${id}`), onSuccess: refresh })
  const status = useMutation({ mutationFn: async ({ id, status, o }) => { await api.patch(`/orders/${id}`, { status }); await api.post('/notifications', { userId: o.userId, code: o.code, status, read: false, date: new Date().toISOString() }) }, onSuccess: refresh })
  const tabs = ['stats', 'cars2', 'orders', 'users', 'content', 'labels', 'brands', 'reviews']
  const sold = (orders.data || []).filter(o => o.status !== 'pending')
  const num = (k, type = 'text') => <input key={k} type={type} aria-label={k} placeholder={k} className={inp} dir="ltr" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex gap-2 mb-6 flex-wrap">{tabs.map(k => <button key={k} onClick={() => setTab(k)} className={ghost + (tab === k ? ' border-gold text-gold' : '')}>{t(k)}</button>)}</div>
      {tab === 'stats' && <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[[t('cars2'), cars.data?.length], [t('orders'), orders.data?.length], [t('users'), users.data?.length], [t('revenue'), fmt(sold.reduce((a, o) => a + o.total, 0))]].map(([l, v]) =>
          <div key={l} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 text-center"><p className="text-zinc-500 text-sm">{l}</p><p className="text-2xl font-bold text-gold mt-1">{v ?? '…'}</p></div>)}</div>}
      {tab === 'cars2' && <>
        <button className={btn + ' mb-4'} onClick={() => setForm(blank)}>{t('add')}</button>
        {form && <form className="grid sm:grid-cols-3 gap-2 mb-6 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800" onSubmit={e => { e.preventDefault(); save.mutate(form) }}>
          <select className={inp} aria-label="brand" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })}>{brands.data?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <select className={inp} aria-label="type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{['sedan', 'suv', 'coupe'].map(x => <option key={x}>{x}</option>)}</select>
          {num('model')}{num('year', 'number')}{num('price', 'number')}{num('stock', 'number')}{num('engine')}{num('hp', 'number')}<ImageField folder="cars" value={form.image} onChange={v => setForm({ ...form, image: v })} />
          <GalleryField folder="cars" value={form.gallery || []} onChange={v => setForm({ ...form, gallery: v })} />
          <input className={inp + ' sm:col-span-3'} aria-label="featuresFa" placeholder="featuresFa: a, b, c" value={form.featuresFa || ''} onChange={e => setForm({ ...form, featuresFa: e.target.value })} />
          <input className={inp + ' sm:col-span-3'} dir="ltr" aria-label="featuresEn" placeholder="featuresEn: a, b, c" value={form.featuresEn || ''} onChange={e => setForm({ ...form, featuresEn: e.target.value })} />
          <button className={btn}>{t('save')}</button><button type="button" className={ghost} onClick={() => setForm(null)}>✕</button>
        </form>}
        <table className="w-full text-sm"><tbody>{cars.data?.map(c => <tr key={c.id} className="border-t border-zinc-200 dark:border-zinc-800">
          <td className="p-2" dir="ltr">{c.brand.toUpperCase()} {c.model}</td><td>{fmt(c.price)}</td><td>{c.stock}</td>
          <td className="text-end p-2 space-x-2 rtl:space-x-reverse"><button className={ghost} onClick={() => setForm(c)}>{t('edit')}</button><button className={ghost} onClick={() => confirm('?') && del.mutate(c.id)}>{t('delete')}</button></td></tr>)}</tbody></table></>}
      {tab === 'orders' && orders.data?.map(o => <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800 py-3 text-sm">
        <span dir="ltr"><b>{o.code}</b> · {o.userName} · {o.phone}</span><span>{fmt(o.total)}</span>
        <select className={inp + ' !w-auto'} aria-label={t('status')} value={o.status} onChange={e => status.mutate({ id: o.id, status: e.target.value, o })}>
          {['pending', 'approved', 'processing', 'done'].map(x => <option key={x} value={x}>{t(x)}</option>)}</select><button className={ghost} onClick={() => confirm('?') && delRow.mutate({ res: 'orders', id: o.id })}>{t('delete')}</button></div>)}
      {tab === 'content' && <ContentTab />}
      {tab === 'labels' && <LabelsTab />}
      {tab === 'brands' && <Crud res="brands" idField fields={[{ k: 'name' }]} img label={b => b.name} />}
      {tab === 'reviews' && <Crud res="testimonials" fields={[{ k: 'name' }, { k: 'rating', n: 1 }, { k: 'textFa', area: 1 }, { k: 'textEn', area: 1 }]} label={r => `${r.name} — ${'★'.repeat(r.rating)}`} />}
      {tab === 'users' && users.data?.map(u => <div key={u.id} className="flex justify-between border-t border-zinc-200 dark:border-zinc-800 py-3 text-sm" dir="ltr"><span>{u.name}</span><span>{u.email}</span><span>{u.role}</span>{u.role !== 'admin' && <button className={ghost} onClick={() => confirm('?') && delRow.mutate({ res: 'users', id: u.id })}>{t('delete')}</button>}</div>)}
    </div>
  )
}
