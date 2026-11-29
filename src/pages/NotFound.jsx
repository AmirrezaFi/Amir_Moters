import { Link } from 'react-router-dom'
import { usePrefs } from '../lib/i18n.jsx'
export default function NotFound() {
  const { t } = usePrefs()
  return (
    <div className="py-32 text-center">
      <h1 className="text-6xl font-extrabold text-gold">404</h1>
      <p className="mt-4">{t('notFound')}</p>
      <Link to="/" className="underline mt-4 inline-block">{t('home')}</Link>
    </div>
  )
}
