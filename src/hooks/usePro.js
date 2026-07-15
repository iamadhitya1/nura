import { useState, useEffect } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'

const BUNDLE_CACHE_KEY = 'rwl_pro'
const BUNDLE_CACHE_TTL = 5 * 60 * 1000

function getBundleCached(email) {
  try {
    const d = JSON.parse(sessionStorage.getItem(BUNDLE_CACHE_KEY))
    if (d?.email === email && Date.now() - d.ts < BUNDLE_CACHE_TTL) return d
  } catch {}
  return null
}

function setBundleCached(email, isPro) {
  sessionStorage.setItem(BUNDLE_CACHE_KEY, JSON.stringify({ email, isPro, ts: Date.now() }))
}

export function usePro() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [isPro, setIsPro] = useState(false)
  const [loading, setLoading] = useState(true)

  const uid = user?.id
  const email = user?.primaryEmailAddress?.emailAddress

  useEffect(() => {
    if (!user) { setLoading(false); return }
    check()
  }, [uid])

  async function check() {
    setLoading(true)

    // 1 — individual Nura subscription via Neon
    try {
      const token = await getToken()
      const res = await fetch('/api/subscription', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        if (data.isPro) { setIsPro(true); setLoading(false); return }
      }
    } catch {}

    // 2 — Rewrite Labs bundle
    if (!email) { setIsPro(false); setLoading(false); return }

    const cached = getBundleCached(email)
    if (cached) { setIsPro(cached.isPro); setLoading(false); return }

    try {
      const r = await fetch(`https://rewritelabs.vercel.app/api/check-sub?email=${encodeURIComponent(email)}`)
      const d = await r.json()
      setIsPro(!!d.isPro)
      setBundleCached(email, !!d.isPro)
    } catch {
      setIsPro(false)
    }

    setLoading(false)
  }

  return { isPro, loading, refetch: check }
}
