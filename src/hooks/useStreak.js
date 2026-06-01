import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

export function useStreak(companionId) {
  const { user } = useUser()
  const [streak, setStreak] = useState(null)

  useEffect(() => {
    if (!user) return
    load()
  }, [user?.id])

  async function load() {
    const { data } = await supabase
      .from('streaks')
      .select('*')
      .eq('user_id', user.id)
      .single()
    setStreak(data || null)
  }

  async function tick() {
    const today = new Date().toISOString().split('T')[0]
    const existing = streak

    if (!existing) {
      const { data } = await supabase
        .from('streaks')
        .insert({ user_id: user.id, companion_id: companionId, count: 1, last_active: today, total_messages: 1 })
        .select().single()
      setStreak(data)
      return
    }

    const last = existing.last_active
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const newCount = last === yesterday ? existing.count + 1 : last === today ? existing.count : 1

    const { data } = await supabase
      .from('streaks')
      .update({ count: newCount, last_active: today, total_messages: (existing.total_messages || 0) + 1 })
      .eq('user_id', user.id)
      .select().single()
    setStreak(data)
  }

  return { streak, tick }
}
