import { Link } from 'react-router-dom'
import { usePrefs } from '../lib/i18n.jsx'
import { useStore } from '../lib/store.jsx'
export default function CarCard({ car }) {
  const { t, fmt } = usePrefs(), s = useStore()
  const b = 'rounded-full bg-white/90 text-black w-8 h-8 grid place-items-center shadow hover:bg-gold'
  return (
    <div className="group relative rounded-2xl overflow-hidden border-4 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:-translate-y-1 hover:border-gold transition">
      <Link to={`/cars/${car.id}`} className="block">
        <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-zinc-800 grid place-items-center text-zinc-400 text-xs" dir="ltr">
          {car.brand.toUpperCase()}
          <img src={car.image} alt={`${car.brand} ${car.model}`} loading="lazy" onError={e => (e.currentTarget.style.display = 'none')} className="absolute inset-0 h-full w-full object-cover" />
          {car.stock === 0 && <span className="absolute bottom-2 start-2 bg-red-600 text-white text-xs px-2 py-1 rounded">{t('soldOut')}</span>}
        </div>
        <div className="p-4 text-center">
          <h3 className="font-semibold" dir="ltr">{car.brand.toUpperCase()} {car.model}</h3>
          <p className="text-sm text-zinc-500">{car.year.toLocaleString(undefined, { useGrouping: false })}</p>
          <p className="mt-1 font-bold text-gold">{fmt(car.price)}</p>
        </div>
      </Link>
      <div className="absolute top-2 end-2 flex flex-col gap-2">
        <button className={b} aria-label={t('wishlist')} onClick={() => s.act('wish', car.id)}>{s.has('wish', car.id) ? '♥' : '♡'}</button>
        <button className={b} aria-label={t('compare')} onClick={() => s.act('cmp', car.id)}>{s.has('cmp', car.id) ? '✓' : '⇄'}</button>
      </div>
    </div>
  )
}
