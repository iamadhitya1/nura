import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

const PAGE_SIZE = 50

export function useMessages(companionId) {
  const { user } = useUser()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!companionId || !user) return
    load()
  }, [companionId, user?.id])

  async function load() {
    setLoading(true)
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('companion_id', companionId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(PAGE_SIZE)

    setMessages(data || [])
    setLoading(false)
  }

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, msg])
  }, [])

  const replaceOptimistic = useCallback((tempId, realMsg) => {
    setMessages(prev => prev.map(m => m.id === tempId ? realMsg : m))
  }, [])

  async function clearAll() {
    await supabase
      .from('messages')
      .delete()
      .eq('companion_id', companionId)
      .eq('user_id', user.id)
    setMessages([])
  }

  return { messages, loading, addMessage, replaceOptimistic, clearAll, refetch: load }
}
