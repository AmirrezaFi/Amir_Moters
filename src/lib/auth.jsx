import { createContext, useContext, useState } from 'react'
import { api } from './api.js'
const Ctx = createContext()
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const persist = u => { setUser(u); u ? localStorage.setItem('user', JSON.stringify(u)) : localStorage.removeItem('user') }
  const login = async (email, password) => {
    const { data } = await api.get('/users', { params: { email, password } })
    if (!data[0]) throw new Error('wrongCred')
    persist(data[0])
  }
  const register = async f => {
    const { data } = await api.get('/users', { params: { email: f.email } })
    if (data.length) throw new Error('exists')
    const r = await api.post('/users', { ...f, role: 'user', createdAt: new Date().toISOString() })
    persist(r.data)
  }
  const update = async f => persist((await api.patch(`/users/${user.id}`, f)).data)
  return <Ctx.Provider value={{ user, login, register, update, logout: () => persist(null) }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
