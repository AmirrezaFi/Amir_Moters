import { Link } from 'react-router-dom'
import { usePrefs } from '../lib/i18n.jsx'
import Logo from './Logo.jsx'
import { useSite } from '../lib/site.js'
export default function Footer() {
  const { t } = usePrefs(), { txt } = useSite()
  return (
    <footer className="bg-black text-zinc-400 text-sm py-10 px-4">
      <div className="mx-auto max-w-7xl flex flex-wrap justify-between gap-6">
        <div><Logo cls="text-white" /><p className="mt-2">{txt('contact', 'contactText')}</p></div>
        <nav className="flex gap-4 items-start">
          <Link to="/cars" className="hover:text-gold">{t('cars')}</Link>
          <Link to="/about" className="hover:text-gold">{t('about')}</Link>
          <Link to="/contact" className="hover:text-gold">{t('contact')}</Link>
          <Link to="/faq" className="hover:text-gold">{t('faq')}</Link>
        </nav>
      </div>
      <p className="text-center mt-8">© 2026 FARSI MOTORS — {t('footer')}</p>
    </footer>
  )
}
