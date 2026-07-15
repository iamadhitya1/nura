import { useState, useEffect, useCallback } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

export function useMessages(companionId) {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!companionId || !user) return
    load()
  }, [companionId, user?.id])

  async function load() {
    setLoading(true)
    const token = await getToken()
    const res = await fetch(`/api/messages?companionId=${companionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    setMessages(res.ok ? await res.json() : [])
    setLoading(false)
  }

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, msg])
  }, [])

  const replaceOptimistic = useCallback((tempId, realMsg) => {
    setMessages(prev => prev.map(m => m.id === tempId ? realMsg : m))
  }, [])

  async function clearAll() {
    const token = await getToken()
    await fetch(`/api/messages?companionId=${companionId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    setMessages([])
  }

  return { messages, loading, addMessage, replaceOptimistic, clearAll, refetch: load }
}
