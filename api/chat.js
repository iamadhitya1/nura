import Groq from 'groq-sdk'
import { verifyToken } from '@clerk/backend'
import { createClient } from '@supabase/supabase-js'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const FREE_LIMIT = 20

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Unauthorized' })

  let userId
  try {
    const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY })
    userId = payload.sub
  } catch (err) {
    console.error('Clerk verify error:', err.message)
    return res.status(401).json({ error: 'Invalid token', detail: err.message })
  }

  const { system, messages, isPro } = req.body

  if (!system || !messages) {
    return res.status(400).json({ error: 'Missing system or messages' })
  }

  // Rate limiting for free users
  if (!isPro) {
    const today = new Date().toISOString().split('T')[0]
    const { data: usage } = await supabase
      .from('daily_usage')
      .select('count')
      .eq('user_id', userId)
      .eq('date', today)
      .single()

    if ((usage?.count || 0) >= FREE_LIMIT) {
      return res.status(429).json({ error: 'Daily limit reached', limit: FREE_LIMIT })
    }

    await supabase
      .from('daily_usage')
      .upsert({ user_id: userId, date: today, count: (usage?.count || 0) + 1 }, { onConflict: 'user_id,date' })
  }

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 360,
      messages: [
        { role: 'system', content: system },
        ...messages,
      ],
    })

    res.status(200).json(response)
  } catch (err) {
    console.error('Groq error:', err.message, err.status)
    res.status(500).json({ error: 'AI error', detail: err.message })
  }
}
