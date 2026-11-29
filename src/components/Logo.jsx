import { useSite } from '../lib/site.js'
export default function Logo({ cls = '' }) {
  const { s } = useSite()
  const name = s.logoText || 'FARSI MOTORS', [a, ...b] = name.split(' ')
  if (s.logoImage) return <img src={s.logoImage} alt={name} className="h-9" />
  return <span className={'font-extrabold tracking-[0.25em] ' + cls} dir="ltr">{a} <span className="text-gold">{b.join(' ')}</span></span>
}
