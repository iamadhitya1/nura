import { useState, useEffect } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

const FREE_LIMIT = 20

export function useMessageLimit(isPro) {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [used, setUsed] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || isPro) { setLoading(false); return }
    load()
  }, [user?.id, isPro])

  async function load() {
    const token = await getToken()
    const res = await fetch('/api/usage', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      setUsed(data.count || 0)
    }
    setLoading(false)
  }

  async function increment() {
    if (isPro) return true
    const token = await getToken()
    const res = await fetch('/api/usage', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return false
    const data = await res.json()
    setUsed(data.count)
    return data.allowed
  }

  const canSend = isPro || used < FREE_LIMIT
  const remaining = isPro ? Infinity : Math.max(0, FREE_LIMIT - used)

  return { canSend, remaining, used, increment, loading }
}
