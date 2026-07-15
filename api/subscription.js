import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  if (req.method === 'GET') {
    const rows = await sql`
      SELECT status, expires_at FROM subscriptions
      WHERE user_id = ${userId} AND status = 'active'
    `
    const sub = rows[0]
    if (!sub) return res.status(200).json({ isPro: false })
    const notExpired = !sub.expires_at || new Date(sub.expires_at) > new Date()
    return res.status(200).json({ isPro: notExpired })
  }

  res.status(405).end()
}
