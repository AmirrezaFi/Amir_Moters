import { useQuery } from '@tanstack/react-query'
import { api } from './api.js'
import { usePrefs } from './i18n.jsx'
export function useSite() {
  const { t, lang } = usePrefs()
  const q = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data) })
  const s = q.data || {}
  const txt = (k, fb) => s[k + (lang === 'fa' ? 'Fa' : 'En')] || t(fb)
  return { s, txt, ready: q.isSuccess || q.isError }
}
