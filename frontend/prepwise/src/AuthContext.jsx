import { createContext, useContext, useEffect, useState } from 'react'
import { api, tokenStore } from './api.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!tokenStore.get())

  useEffect(() => {
    if (!tokenStore.get()) return
    api.me().then((d) => setUser(d.user)).catch(() => tokenStore.clear()).finally(() => setLoading(false))
  }, [])

  const finish = (d) => { tokenStore.set(d.token); setUser(d.user) }
  const login = async (f) => finish(await api.login(f))
  const signup = async (f) => finish(await api.signup(f))
  const logout = () => { tokenStore.clear(); setUser(null) }

  return <Ctx.Provider value={{ user, loading, login, signup, logout }}>{children}</Ctx.Provider>
}
