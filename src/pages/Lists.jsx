import { useStore, useCarsByIds } from '../lib/store.jsx'
import { usePrefs } from '../lib/i18n.jsx'
import CarCard from '../components/CarCard.jsx'
import { ghost, feats } from '../lib/ui.js'
export function Wishlist() {
  const { t } = usePrefs(), s = useStore(), { data = [] } = useCarsByIds(s.wish)
  return <div className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-2xl font-bold mb-6">{t('wishlist')}</h1>
    {!s.wish.length ? <p className="text-center py-20 text-zinc-500">{t('empty')}</p> :
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{data.filter(c => s.wish.includes(c.id)).map(c => <CarCard key={c.id} car={c} />)}</div>}</div>
}
export function Compare() {
  const { t, fmt, lang } = usePrefs(), s = useStore(), { data = [] } = useCarsByIds(s.cmp)
  const cars = data.filter(c => s.cmp.includes(c.id))
  const rows = [['price', c => fmt(c.price)], ['year', c => c.year.toLocaleString(undefined, { useGrouping: false })], ['engine', c => c.engine], ['hp', c => c.hp + ' HP'], ['gearbox', c => t('auto')], ['fuel', c => c.consumption ? c.consumption + ' L/100km' : 'EV'], ['features', c => feats(c, lang).join(' · ')], ['stock', c => c.stock > 0 ? c.stock : t('soldOut')]]
  return <div className="mx-auto max-w-7xl px-4 py-10 overflow-x-auto"><h1 className="text-2xl font-bold mb-6">{t('compare')}</h1>
    {!cars.length ? <p className="text-center py-20 text-zinc-500">{t('compareHint')}</p> :
      <table className="w-full text-sm text-center">
        <thead><tr><th />{cars.map(c => <th key={c.id} className="p-3" dir="ltr">{c.brand.toUpperCase()} {c.model}<br /><button className={ghost + ' mt-2'} onClick={() => s.act('cmp', c.id)}>{t('remove')}</button></th>)}</tr></thead>
        <tbody>{rows.map(([k, fn]) => <tr key={k} className="border-t border-zinc-200 dark:border-zinc-800"><th className="p-3 text-zinc-500 text-start">{t(k)}</th>{cars.map(c => <td key={c.id} className="p-3" dir="ltr">{fn(c)}</td>)}</tr>)}</tbody>
      </table>}</div>
}
