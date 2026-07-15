import { useState, useEffect } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

export function useCompanion() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [companion, setCompanion] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    load()
  }, [user?.id])

  async function load() {
    const token = await getToken()
    const res = await fetch('/api/companion', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) { setLoading(false); return }
    const data = await res.json()
    setCompanion(data || null)
    setLoading(false)
  }

  async function create(profile) {
    const token = await getToken()
    const res = await fetch('/api/companion', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    if (!res.ok) return { data: null, error: await res.text() }
    const data = await res.json()
    setCompanion(data)
    return { data, error: null }
  }

  async function update(fields) {
    if (!companion) return
    const token = await getToken()
    const res = await fetch('/api/companion', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: companion.id, ...fields }),
    })
    if (!res.ok) return { data: null, error: await res.text() }
    const data = await res.json()
    setCompanion(data)
    return { data, error: null }
  }

  return { companion, loading, create, update, refetch: load }
}
