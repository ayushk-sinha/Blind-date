'use client'


import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'


export default function LoginPage() {
const router = useRouter()
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
const [isSignup, setIsSignup] = useState(false)


console.log('Supabase client:', supabase)

const handleAuth = async () => {
  console.log('Clicked auth button')

  let result

  if (isSignup) {
    result = await supabase.auth.signUp({
      email,
      password,
    })
  } else {
    result = await supabase.auth.signInWithPassword({
      email,
      password,
    })
  }

  const { data, error } = result

  console.log('Auth response:', data, error)

  if (error) {
    alert(error.message)
    return
  }

  // get logged-in user
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return

  // check if profile exists
  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('id', auth.user.id)
    .single()

  if (profile) {
    router.push('/vibe')
  } else {
    router.push('/onboarding')
  }


}



return (
<div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-500">
<div className="bg-white p-8 rounded-xl w-96 space-y-4">
<h1 className="text-2xl font-bold text-center">Blind Date</h1>
<input className="w-full border p-2" placeholder="Email" onChange={e => setEmail(e.target.value)} />
<input className="w-full border p-2" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
<button onClick={handleAuth} className="w-full bg-black text-white py-2 rounded">
{isSignup ? 'Sign Up' : 'Login'}
</button>
<p className="text-sm text-center cursor-pointer" onClick={() => setIsSignup(!isSignup)}>
{isSignup ? 'Already have an account?' : 'Create new account'}
</p>
</div>
</div>
)
}