import { useState, useEffect } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

export function useStreak(companionId) {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [streak, setStreak] = useState(null)

  useEffect(() => {
    if (!user) return
    load()
  }, [user?.id])

  async function load() {
    const token = await getToken()
    const res = await fetch('/api/streak', {
      headers: { Authorization: `Bearer ${token}` },
    })
    setStreak(res.ok ? await res.json() : null)
  }

  async function tick() {
    const token = await getToken()
    const res = await fetch('/api/streak', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ companionId }),
    })
    if (res.ok) setStreak(await res.json())
  }

  return { streak, tick }
}
