import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { usePrefs } from '../lib/i18n.jsx'
import { inp, btn } from '../lib/ui.js'
export default function Auth({ register: reg }) {
  const { t } = usePrefs(), { login, register } = useAuth(), nav = useNavigate(), loc = useLocation()
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '' })
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setErr('')
    if (!/^\S+@\S+\.\S+$/.test(f.email) || f.password.length < 6 || (reg && f.name.trim().length < 3)) return setErr('invalid')
    setBusy(true)
    try { reg ? await register(f) : await login(f.email, f.password); nav(loc.state?.from || '/', { replace: true }) }
    catch (x) { setErr(x.message in { exists: 1, wrongCred: 1 } ? x.message : 'error') }
    setBusy(false)
  }
  const set = k => e => setF({ ...f, [k]: e.target.value })
  document.title = `${reg ? t('register') : t('login')} | FARSI MOTORS`
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm px-4 py-16 space-y-4">
      <h1 className="text-2xl font-bold text-center">{reg ? t('register') : t('login')}</h1>
      {loc.state?.from && <p className="text-center text-sm text-zinc-500">{t('goLogin')}</p>}
      {reg && <input className={inp} placeholder={t('name')} aria-label={t('name')} value={f.name} onChange={set('name')} />}
      <input className={inp} dir="ltr" type="email" placeholder={t('email')} aria-label={t('email')} value={f.email} onChange={set('email')} />
      <input className={inp} dir="ltr" type="password" placeholder={t('password')} aria-label={t('password')} value={f.password} onChange={set('password')} />
      {reg && <input className={inp} dir="ltr" placeholder={t('phone')} aria-label={t('phone')} value={f.phone} onChange={set('phone')} />}
      {err && <p role="alert" className="text-red-500 text-sm">{t(err)}</p>}
      <button className={btn + ' w-full'} disabled={busy}>{reg ? t('register') : t('login')}</button>
      <p className="text-center text-sm">{reg ? t('haveAccount') : t('noAccount')} <Link className="text-gold underline" to={reg ? '/login' : '/register'}>{reg ? t('login') : t('register')}</Link></p>
    </form>
  )
}
