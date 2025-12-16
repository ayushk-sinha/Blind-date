'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [bio, setBio] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')

  // ✅ LOAD SESSION ON MOUNT
  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getSession()
      setUserId(data.session?.user.id ?? null)
    }

    loadUser()
  }, [])

  const handleSave = async () => {
    if (!userId) {
      alert('Not authenticated')
      return
    }

    const { error } = await supabase.from('users').upsert({
  id: userId,
  name,
  age: Number(age),
  bio,
  photo_url: photoUrl,
})


    if (error) {
      alert(error.message)
      return
    }

    router.push('/vibe')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl w-96 space-y-4">
        <h2 className="text-xl font-bold text-center">Your Profile</h2>

        <input className="w-full border p-2" placeholder="Name" onChange={(e) => setName(e.target.value)} />
        <input className="w-full border p-2" type="number" placeholder="Age" onChange={(e) => setAge(e.target.value)} />
        <textarea className="w-full border p-2" placeholder="Short bio" onChange={(e) => setBio(e.target.value)} />
        <input className="w-full border p-2" placeholder="Photo URL" onChange={(e) => setPhotoUrl(e.target.value)} />

        <button onClick={handleSave} className="w-full bg-black text-white py-2 rounded">
          Continue
        </button>
      </div>
    </div>
  )
}
