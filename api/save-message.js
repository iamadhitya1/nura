import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  const { message } = req.body
  if (!message || message.user_id !== userId) return res.status(400).end()

  const { id: _tmp, ...msg } = message
  await sql`
    INSERT INTO messages (user_id, companion_id, role, content, mood)
    VALUES (${msg.user_id}, ${msg.companion_id}, ${msg.role}, ${msg.content}, ${msg.mood || 'happy'})
  `
  res.status(200).json({ ok: true })
}
