'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { findOrCreateMatch } from '@/lib/matchUser'




export default function VibePage() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)

  const [answers, setAnswers] = useState({
    q1: 3,
    q2: 3,
    q3: 3,
    q4: 3,
    q5: 3,
  })

  // Load authenticated user
  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getSession()
      setUserId(data.session?.user.id ?? null)
    }

    loadUser()
  }, [])

  const handleChange = (key: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async () => {
    if (!userId) {
      alert('Not authenticated')
      return
    }

    const { error } = await supabase.from('vibe_answers').upsert(
  {
    user_id: userId,
    ...answers,
  },
  { onConflict: 'user_id' }
)


    if (error) {
      alert(error.message)
      return
    }
const match = await findOrCreateMatch(userId)

if (!match) {
  alert('Waiting for another user')
  return
}

router.push(`/chat/${match.id}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8 w-96 space-y-6">
        <h2 className="text-xl font-bold text-center">Your Vibe</h2>

        {Object.keys(answers).map((key, index) => (
          <div key={key}>
            <label className="block font-medium mb-1">
              Question {index + 1}
            </label>
            <input
              type="range"
              min="1"
              max="5"
              value={answers[key as keyof typeof answers]}
              onChange={(e) =>
                handleChange(key, Number(e.target.value))
              }
              className="w-full"
            />
          </div>
        ))}

        <button
          onClick={handleSubmit}
          className="w-full bg-black text-white py-2 rounded"
        >
          Find My Match
        </button>
      </div>
    </div>
  )
}
