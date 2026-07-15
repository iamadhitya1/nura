import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)
const FREE_LIMIT = 20

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  const today = new Date().toISOString().split('T')[0]

  if (req.method === 'GET') {
    const rows = await sql`
      SELECT count FROM daily_usage WHERE user_id = ${userId} AND date = ${today}
    `
    return res.status(200).json({ count: rows[0]?.count || 0, limit: FREE_LIMIT })
  }

  if (req.method === 'POST') {
    const rows = await sql`
      INSERT INTO daily_usage (user_id, date, count) VALUES (${userId}, ${today}, 1)
      ON CONFLICT (user_id, date) DO UPDATE SET count = daily_usage.count + 1
      RETURNING count
    `
    const newCount = rows[0].count
    return res.status(200).json({ count: newCount, allowed: newCount <= FREE_LIMIT })
  }

  res.status(405).end()
}
