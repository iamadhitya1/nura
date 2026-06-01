import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

export function useMemories(companionId) {
  const { user } = useUser()
  const [memories, setMemories] = useState([])

  useEffect(() => {
    if (!companionId || !user) return
    load()
  }, [companionId, user?.id])

  async function load() {
    const { data } = await supabase
      .from('memories')
      .select('*')
      .eq('companion_id', companionId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)

    setMemories(data || [])
  }

  async function add(content, source = 'manual') {
    const { data } = await supabase
      .from('memories')
      .insert({ content, source, companion_id: companionId, user_id: user.id })
      .select()
      .single()

    if (data) setMemories(prev => [data, ...prev].slice(0, 20))
  }

  async function addBatch(items) {
    if (!items.length) return
    const rows = items.map(content => ({
      content, source: 'auto', companion_id: companionId, user_id: user.id
    }))
    const { data } = await supabase.from('memories').insert(rows).select()
    if (data) setMemories(prev => [...data, ...prev].slice(0, 20))
  }

  async function remove(id) {
    await supabase.from('memories').delete().eq('id', id)
    setMemories(prev => prev.filter(m => m.id !== id))
  }

  return { memories: memories.map(m => m.content), rawMemories: memories, add, addBatch, remove, refetch: load }
}
