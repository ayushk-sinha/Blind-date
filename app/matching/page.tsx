'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useParams } from 'next/navigation'

export default function MatchPage() {
  const { id } = useParams()
  const [match, setMatch] = useState<any>(null)

  useEffect(() => {
    const loadMatch = async () => {
      const { data } = await supabase
        .from('matches')
        .select('*')
        .eq('id', id)
        .single()

      setMatch(data)
    }

    loadMatch()
  }, [id])

  if (!match) return <p className="p-8">Loading match...</p>

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-pink-500">
      <div className="bg-white p-8 rounded-xl w-96 space-y-4 text-center">
        <h2 className="text-xl font-bold">You have a blind match 💜</h2>

        <p className="text-gray-600">
          Compatibility: {(match.compatibility * 100).toFixed(0)}%
        </p>

        <div className="h-32 bg-gray-200 rounded flex items-center justify-center">
          <span className="text-gray-500">Photo Hidden</span>
        </div>

        <a
          href={`/chat/${match.id}`}
          className="block bg-black text-white py-2 rounded"
        >
          Start Chat
        </a>
      </div>
    </div>
  )
}
