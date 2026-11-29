import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { usePrefs } from '../lib/i18n.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useStore } from '../lib/store.jsx'
import Logo from './Logo.jsx'
import { ghost } from '../lib/ui.js'
export default function Header() {
  const { t, lang, setLang, dark, setDark } = usePrefs()
  const { user, logout } = useAuth(), s = useStore(), [open, setOpen] = useState(false)
  const { data: ns = [] } = useQuery({ queryKey: ['notifs', user?.id], enabled: !!user, refetchInterval: 15000, queryFn: () => api.get(`/notifications?userId=${user.id}&read=false`).then(r => r.data) })
  const link = ({ isActive }) => 'hover:text-gold transition ' + (isActive ? 'text-gold' : '')
  const links = <>
    <NavLink to="/" end className={link}>{t('home')}</NavLink>
    <NavLink to="/cars" className={link}>{t('cars')}</NavLink>
    <NavLink to="/about" className={link}>{t('about')}</NavLink>
    <NavLink to="/contact" className={link}>{t('contact')}</NavLink>
    <NavLink to="/faq" className={link}>{t('faq')}</NavLink>
    {user?.role === 'admin' && <NavLink to="/admin" className={link}>{t('admin')}</NavLink>}
  </>
  const userBtns = user && <>
    <Link to="/profile" className={ghost} aria-label={t('notifications')}>🔔 {ns.length}</Link>
    <Link to="/wishlist" className={ghost} aria-label={t('wishlist')}>♥ {s.wish.length}</Link>
    <Link to="/compare" className={ghost} aria-label={t('compare')}>⇄ {s.cmp.length}</Link>
    <Link to="/profile" className={ghost}>{user.name.split(' ')[0]}</Link>
    <button className={ghost} onClick={logout}>{t('logout')}</button>
  </>
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/80 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="text-base sm:text-lg" aria-label="FARSI MOTORS"><Logo /></Link>
        <nav className="hidden lg:flex items-center gap-5 text-sm">{links}</nav>
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-2">{userBtns}</div>
          {user && <Link to="/cart" className={ghost} aria-label={t('cart')}>🛒 {s.cart.length}</Link>}
          <button className={ghost} aria-label="Language" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>{lang === 'fa' ? 'EN' : 'فا'}</button>
          <button className={ghost} aria-label="Theme" onClick={() => setDark(!dark)}>{dark ? '☀️' : '🌙'}</button>
          {!user && <Link to="/login" className="rounded-full bg-gold text-black px-4 py-1.5 text-sm font-semibold">{t('login')}</Link>}
          <button className={ghost + ' lg:hidden'} aria-label={t('menu')} aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        </div>
      </div>
      {open && <nav className="lg:hidden border-t border-zinc-200 dark:border-zinc-800 px-4 py-4 flex flex-col gap-4 text-sm" onClick={() => setOpen(false)}>
        {links}<div className="flex flex-wrap gap-2">{userBtns}</div>
      </nav>}
    </header>
  )
}
