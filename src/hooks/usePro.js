import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

export function usePro() {
  const { user } = useUser()
  const [isPro, setIsPro] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    checkPro()
  }, [user?.id])

  async function checkPro() {
    try {
      const { data } = await supabase
        .from('subscriptions')
        .select('status, expires_at')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single()

      if (data) {
        const notExpired = !data.expires_at || new Date(data.expires_at) > new Date()
        setIsPro(notExpired)
      } else {
        setIsPro(false)
      }
    } catch {
      setIsPro(false)
    } finally {
      setLoading(false)
    }
  }

  return { isPro, loading, refetch: checkPro }
}
