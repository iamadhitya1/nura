import Groq from 'groq-sdk'
import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
const sql = neon(process.env.DATABASE_URL)
const FREE_LIMIT = 20

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).json({ error: 'Unauthorized' }) }

  const { system, messages, isPro } = req.body
  if (!system || !messages) return res.status(400).json({ error: 'Missing system or messages' })

  if (!isPro) {
    const today = new Date().toISOString().split('T')[0]
    const rows = await sql`SELECT count FROM daily_usage WHERE user_id = ${userId} AND date = ${today}`
    if ((rows[0]?.count || 0) >= FREE_LIMIT) {
      return res.status(429).json({ error: 'Daily limit reached', limit: FREE_LIMIT })
    }
    await sql`
      INSERT INTO daily_usage (user_id, date, count) VALUES (${userId}, ${today}, 1)
      ON CONFLICT (user_id, date) DO UPDATE SET count = daily_usage.count + 1
    `
  }

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 360,
      messages: [{ role: 'system', content: system }, ...messages],
    })
    res.status(200).json(response)
  } catch (err) {
    console.error('Groq error:', err.message)
    res.status(500).json({ error: 'AI error', detail: err.message })
  }
}
