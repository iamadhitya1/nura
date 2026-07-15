import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  if (req.method === 'GET') {
    const rows = await sql`SELECT * FROM streaks WHERE user_id = ${userId}`
    return res.status(200).json(rows[0] || null)
  }

  if (req.method === 'POST') {
    const { companionId } = req.body
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

    const existing = (await sql`SELECT * FROM streaks WHERE user_id = ${userId}`)[0]

    if (!existing) {
      const rows = await sql`
        INSERT INTO streaks (user_id, companion_id, count, last_active, total_messages)
        VALUES (${userId}, ${companionId}, 1, ${today}, 1)
        RETURNING *
      `
      return res.status(200).json(rows[0])
    }

    const last = existing.last_active?.toISOString?.().split('T')[0] ?? String(existing.last_active).split('T')[0]
    const newCount = last === yesterday ? existing.count + 1 : last === today ? existing.count : 1
    const rows = await sql`
      UPDATE streaks SET count = ${newCount}, last_active = ${today}, total_messages = ${(existing.total_messages || 0) + 1}
      WHERE user_id = ${userId}
      RETURNING *
    `
    return res.status(200).json(rows[0])
  }

  res.status(405).end()
}
