'use client'


import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'


const AuthContext = createContext<any>(null)
export const AuthProvider = ({ children }: any) => {
const [user, setUser] = useState<any>(null)
const [loading, setLoading] = useState(true)


useEffect(() => {
supabase.auth.getSession().then(({ data }) => {
setUser(data.session?.user ?? null)
setLoading(false)
})


supabase.auth.onAuthStateChange((_event, session) => {
setUser(session?.user ?? null)
})
}, [])


return (
<AuthContext.Provider value={{ user, loading }}>
{children}
</AuthContext.Provider>
)
}


export const useAuth = () => useContext(AuthContext)