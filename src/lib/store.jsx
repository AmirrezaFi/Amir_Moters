import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from './auth.jsx'
import { api } from './api.js'
const Ctx = createContext()
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
export function StoreProvider({ children }) {
  const { user } = useAuth(), nav = useNavigate(), uid = user?.id
  const [lists, setLists] = useState({ cart: [], wish: [], cmp: [] })
  const [msg, setMsg] = useState('')
  useEffect(() => setLists({ cart: load(`cart_${uid}`), wish: load(`wish_${uid}`), cmp: load(`cmp_${uid}`) }), [uid])
  const save = (n, a) => { setLists(l => ({ ...l, [n]: a })); localStorage.setItem(`${n}_${uid}`, JSON.stringify(a)) }
  const toast = m => { setMsg(m); setTimeout(() => setMsg(''), 2500) }
  const act = (n, id) => {
    if (!user) return nav('/login')
    const a = lists[n]
    save(n, a.includes(id) ? a.filter(x => x !== id) : [...a, id].slice(n === 'cmp' ? -4 : -99))
  }
  return <Ctx.Provider value={{ ...lists, act, save, toast, has: (n, id) => lists[n].includes(id) }}>
    {children}
    {msg && <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gold text-black px-5 py-2 rounded-full text-sm shadow-lg z-50">{msg}</div>}
  </Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
export const useCarsByIds = ids => useQuery({
  queryKey: ['carsByIds', ids], enabled: ids.length > 0,
  queryFn: () => api.get('/cars?' + ids.map(i => 'id=' + i).join('&')).then(r => r.data)
})
