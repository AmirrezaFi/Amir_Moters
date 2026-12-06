import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useStore, useCarsByIds } from '../lib/store.jsx'
import { usePrefs } from '../lib/i18n.jsx'
import { inp, btn, ghost } from '../lib/ui.js'
export default function Cart() {
  const { t, fmt } = usePrefs(), { user } = useAuth(), s = useStore(), nav = useNavigate()
  const { data: cars = [] } = useCarsByIds(s.cart)
  const [phone, setPhone] = useState(user.phone || ''), [note, setNote] = useState('')
  const items = cars.filter(c => s.cart.includes(c.id) && c.stock > 0)
  const total = items.reduce((a, c) => a + c.price, 0)
  const order = useMutation({
    mutationFn: () => api.post('/orders', {
      userId: user.id, userName: user.name, phone, note, total, status: 'pending', date: new Date().toISOString(),
      code: 'FM-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      items: items.map(c => ({ carId: c.id, title: `${c.brand.toUpperCase()} ${c.model}`, price: c.price }))
    }),
    onSuccess: () => { s.save('cart', []); s.toast(t('ordered')); nav('/profile') }
  })
  document.title = `${t('cart')} | FARSI MOTORS`
  if (!s.cart.length) return <p className="py-32 text-center text-zinc-500">{t('emptyCart')}</p>
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold">{t('cart')}</h1>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {cars.map(c => <li key={c.id} className="flex items-center justify-between py-3">
          <span dir="ltr">{c.brand.toUpperCase()} {c.model}</span>
          <span className="flex items-center gap-4"><b className="text-gold">{fmt(c.price)}</b><button className={ghost} onClick={() => s.act('cart', c.id)}>{t('remove')}</button></span>
        </li>)}
      </ul>
      <p className="font-bold text-lg">{t('total')}: <span className="text-gold">{fmt(total)}</span></p>
      <input className={inp} dir="ltr" placeholder={t('phone')} aria-label={t('phone')} value={phone} onChange={e => setPhone(e.target.value)} />
      <textarea className={inp} rows="3" placeholder={t('note')} aria-label={t('note')} value={note} onChange={e => setNote(e.target.value)} />
      <button className={btn} disabled={!items.length || phone.length < 7 || order.isPending} onClick={() => order.mutate()}>{t('placeOrder')}</button>
    </div>
  )
}
