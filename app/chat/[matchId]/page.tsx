'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

type Message = {
  id: string
  sender_id: string
  content: string
  created_at: string
}

const REVEAL_AFTER = 10

export default function ChatPage() {
  // 🔑 normalize matchId (CRITICAL FIX)
  const params = useParams()
  const matchId =
    typeof params.matchId === 'string'
      ? params.matchId
      : params.matchId?.[0]

  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const [compatibility, setCompatibility] = useState<number | null>(null)
  const [isRevealed, setIsRevealed] = useState(false)
  const [otherProfile, setOtherProfile] = useState<{
    name: string
    photo_url: string | null
  } | null>(null)

  /* ---------------------------------------------------
     1️⃣ Load user, messages, match data
  --------------------------------------------------- */
  useEffect(() => {
    if (!matchId) return

    const init = async () => {
      const { data: auth } = await supabase.auth.getUser()
      if (!auth.user) return

      setUserId(auth.user.id)

      // load messages
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true })

      setMessages(msgs || [])

      // load match info
      const { data: match, error: matchError } = await supabase
        .from('matches')
        .select('compatibility, user1, user2')
        .eq('id', matchId)
        .single()

      if (matchError || !match) {
        console.error('Match fetch failed', matchError)
        return
      }

      setCompatibility(match.compatibility)

      // reveal immediately if already enough messages
      if ((msgs?.length || 0) >= REVEAL_AFTER) {
        await revealProfile(match, auth.user.id)
      }

      setReady(true)
    }

    init()
  }, [matchId])

  /* ---------------------------------------------------
     2️⃣ Realtime messages
  --------------------------------------------------- */
  useEffect(() => {
    if (!ready || !matchId) return

    const channel = supabase
      .channel(`chat-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        async (payload) => {
          setMessages((prev) => {
            const updated = [...prev, payload.new as Message]

            // reveal ONLY once at exact threshold
            if (
              updated.length === REVEAL_AFTER &&
              !isRevealed &&
              userId
            ) {
              triggerReveal()
            }

            return updated
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [ready, matchId, isRevealed, userId])

  /* ---------------------------------------------------
     3️⃣ Reveal helpers
  --------------------------------------------------- */
  const triggerReveal = async () => {
    if (!userId || !matchId) return

    const { data: match } = await supabase
      .from('matches')
      .select('user1, user2')
      .eq('id', matchId)
      .single()

    if (!match) return

    await revealProfile(match, userId)
  }

  const revealProfile = async (
    match: { user1: string; user2: string },
    currentUserId: string
  ) => {
    const otherUserId =
      match.user1 === currentUserId ? match.user2 : match.user1

    const { data: profile, error } = await supabase
      .from('users')
      .select('name, photo_url')
      .eq('id', otherUserId)
      .single()

    if (error || !profile) {
      console.error('Profile fetch failed', error)
      return
    }

    setOtherProfile({
      name: profile.name,
      photo_url:
        profile.photo_url ||
        'https://randomuser.me/api/portraits/lego/1.jpg',
    })
    setIsRevealed(true)
  }

  /* ---------------------------------------------------
     4️⃣ Send message
  --------------------------------------------------- */
  const sendMessage = async () => {
    if (!text.trim() || !userId || !matchId) return

    await supabase.from('messages').insert({
      match_id: matchId,
      sender_id: userId,
      content: text.trim(),
    })

    setText('')
  }

  if (!ready) {
    return <p className="p-4">Loading chat…</p>
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* HEADER */}
      <div className="p-4 bg-white shadow text-center">
        <div className="font-bold">Blind Chat</div>
        {compatibility !== null && (
          <div className="text-sm text-purple-600">
            🔥 {(compatibility * 100).toFixed(0)}% Vibe Match
          </div>
        )}
      </div>

      {/* PROFILE REVEAL */}
      {isRevealed ? (
        <div className="bg-white p-4 text-center border-b">
          <p className="font-semibold">{otherProfile?.name}</p>
          <img
            src={
              otherProfile?.photo_url ||
              'https://randomuser.me/api/portraits/lego/2.jpg'
            }
            alt="Profile"
            className="w-24 h-24 rounded-full mx-auto mt-2 object-cover"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).src =
                'https://randomuser.me/api/portraits/lego/3.jpg'
            }}
          />
        </div>
      ) : (
        <div className="bg-gray-100 p-3 text-center text-gray-500">
          🔒 Profile unlocks after {REVEAL_AFTER} messages
        </div>
      )}

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-xs p-2 rounded ${
              m.sender_id === userId
                ? 'ml-auto bg-black text-white'
                : 'mr-auto bg-white border'
            }`}
          >
            {m.content}
          </div>
        ))}
      </div>

      {/* INPUT */}
      <div className="p-4 bg-white flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
        />
        <button
          onClick={sendMessage}
          className="bg-black text-white px-4 rounded"
        >
          Send
        </button>
      </div>
    </div>
  )
}
