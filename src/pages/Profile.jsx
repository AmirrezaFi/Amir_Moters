import { useEffect, useState } from 'react'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useStore } from '../lib/store.jsx'
import { usePrefs } from '../lib/i18n.jsx'
import { inp, btn } from '../lib/ui.js'
export default function Profile() {
  const { t, fmt } = usePrefs(), { user, update } = useAuth(), s = useStore()
  const [f, setF] = useState({ name: user.name, phone: user.phone || '' })
  const { data: orders = [] } = useQuery({ queryKey: ['myOrders', user.id], queryFn: () => api.get(`/orders?userId=${user.id}&_sort=date&_order=desc`).then(r => r.data) })
  const qc = useQueryClient()
  const { data: notifs = [] } = useQuery({ queryKey: ['allNotifs', user.id], queryFn: () => api.get(`/notifications?userId=${user.id}&_sort=date&_order=desc`).then(r => r.data) })
  useEffect(() => { const u = notifs.filter(n => !n.read); if (u.length) Promise.all(u.map(n => api.patch(`/notifications/${n.id}`, { read: true }))).then(() => qc.invalidateQueries({ queryKey: ['notifs'] })) }, [notifs, qc])
  document.title = `${t('profile')} | FARSI MOTORS`
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <form className="space-y-3" onSubmit={async e => { e.preventDefault(); await update(f); s.toast(t('saved')) }}>
        <h1 className="text-2xl font-bold">{t('profile')}</h1>
        <input className={inp} aria-label={t('name')} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
        <input className={inp} dir="ltr" aria-label={t('phone')} value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} />
        <button className={btn} disabled={f.name.trim().length < 3}>{t('save')}</button>
      </form>
      <section>
        <h2 className="text-xl font-bold mb-3">{t('notifications')}</h2>
        {notifs.length === 0 && <p className="text-zinc-500 mb-6">{t('noNotif')}</p>}
        {notifs.slice(0, 5).map(n => <p key={n.id} className={'text-sm py-1 ' + (n.read ? 'text-zinc-500' : 'text-gold')}>🔔 {t('notifStatus')} <b>{t(n.status)}</b> (<span dir="ltr">{n.code}</span>)</p>)}
      </section>
      <section>
        <h2 className="text-xl font-bold mb-3">{t('orders')}</h2>
        {orders.length === 0 && <p className="text-zinc-500">{t('empty')}</p>}
        {orders.map(o => <div key={o.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 mb-3">
          <div className="flex justify-between text-sm"><span>{t('orderCode')}: <b dir="ltr">{o.code}</b></span><span className="text-gold">{t(o.status)}</span></div>
          <p className="text-sm mt-1" dir="ltr">{o.items.map(i => i.title).join(' · ')}</p>
          <p className="font-bold mt-1">{fmt(o.total)}</p>
        </div>)}
      </section>
    </div>
  )
}
