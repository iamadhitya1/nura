import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  const companionId = req.query.companionId

  if (req.method === 'GET') {
    if (!companionId) return res.status(400).json({ error: 'Missing companionId' })
    const rows = await sql`
      SELECT * FROM messages
      WHERE companion_id = ${companionId} AND user_id = ${userId}
      ORDER BY created_at ASC LIMIT 50
    `
    return res.status(200).json(rows)
  }

  if (req.method === 'DELETE') {
    if (!companionId) return res.status(400).json({ error: 'Missing companionId' })
    await sql`
      DELETE FROM messages WHERE companion_id = ${companionId} AND user_id = ${userId}
    `
    return res.status(200).json({ ok: true })
  }

  res.status(405).end()
}
