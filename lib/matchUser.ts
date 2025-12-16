import { supabase } from './supabaseClient'

export async function findOrCreateMatch(userId: string) {
  console.log('Matching started for:', userId)

  const { data: myVibe } = await supabase
    .from('vibe_answers')
    .select('*')
    .eq('user_id', userId)
    .single()

  console.log('My vibe:', myVibe)

  const { data: otherVibes } = await supabase
    .from('vibe_answers')
    .select('*')
    .neq('user_id', userId)

  console.log('Other vibes:', otherVibes)

  if (!otherVibes || otherVibes.length === 0) {
    console.log('No other users found')
    return null
  }

  const other = otherVibes[0]

  const diff =
    Math.abs(myVibe.q1 - other.q1) +
    Math.abs(myVibe.q2 - other.q2) +
    Math.abs(myVibe.q3 - other.q3) +
    Math.abs(myVibe.q4 - other.q4) +
    Math.abs(myVibe.q5 - other.q5)

  const compatibility = 1 - diff / 20

  console.log('Compatibility:', compatibility)

  const { data: match, error } = await supabase
    .from('matches')
    .insert({
      user1: userId,
      user2: other.user_id,
      compatibility,
      status: 'active',
    })
    .select()
    .single()

  console.log('Match insert result:', match, error)

  if (error) return null
  return match
}
