import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

const FREE_LIMIT = 20

export function useMessageLimit(isPro) {
  const { user } = useUser()
  const [used, setUsed] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || isPro) { setLoading(false); return }
    load()
  }, [user?.id, isPro])

  async function load() {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('daily_usage')
      .select('count')
      .eq('user_id', user.id)
      .eq('date', today)
      .single()
    setUsed(data?.count || 0)
    setLoading(false)
  }

  async function increment() {
    if (isPro) return true
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('daily_usage')
      .upsert({ user_id: user.id, date: today, count: used + 1 }, { onConflict: 'user_id,date' })
      .select().single()
    const newCount = data?.count || used + 1
    setUsed(newCount)
    return newCount <= FREE_LIMIT
  }

  const canSend = isPro || used < FREE_LIMIT
  const remaining = isPro ? Infinity : Math.max(0, FREE_LIMIT - used)

  return { canSend, remaining, used, increment, loading }
}
