import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'

export function useCompanion() {
  const { user } = useUser()
  const [companion, setCompanion] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    load()
  }, [user?.id])

  async function load() {
    const { data } = await supabase
      .from('companions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    setCompanion(data || null)
    setLoading(false)
  }

  async function create(profile) {
    const { data, error } = await supabase
      .from('companions')
      .insert({ ...profile, user_id: user.id })
      .select()
      .single()

    if (!error) setCompanion(data)
    return { data, error }
  }

  async function update(fields) {
    if (!companion) return
    const { data, error } = await supabase
      .from('companions')
      .update(fields)
      .eq('id', companion.id)
      .select()
      .single()

    if (!error) setCompanion(data)
    return { data, error }
  }

  return { companion, loading, create, update, refetch: load }
}
