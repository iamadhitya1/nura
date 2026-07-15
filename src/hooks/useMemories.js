import { useState, useEffect } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

export function useMemories(companionId) {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [memories, setMemories] = useState([])

  useEffect(() => {
    if (!companionId || !user) return
    load()
  }, [companionId, user?.id])

  async function load() {
    const token = await getToken()
    const res = await fetch(`/api/memories?companionId=${companionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    setMemories(res.ok ? await res.json() : [])
  }

  async function add(content, source = 'manual') {
    const token = await getToken()
    const res = await fetch('/api/memories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ companionId, content, source }),
    })
    if (!res.ok) return
    const data = await res.json()
    setMemories(prev => [data, ...prev].slice(0, 20))
  }

  async function addBatch(items) {
    if (!items.length) return
    const token = await getToken()
    const res = await fetch('/api/memories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ companionId, batch: items }),
    })
    if (!res.ok) return
    const data = await res.json()
    setMemories(prev => [...data, ...prev].slice(0, 20))
  }

  async function remove(id) {
    const token = await getToken()
    await fetch(`/api/memories?id=${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    setMemories(prev => prev.filter(m => m.id !== id))
  }

  return { memories: memories.map(m => m.content), rawMemories: memories, add, addBatch, remove, refetch: load }
}
