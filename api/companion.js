import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  if (req.method === 'GET') {
    const rows = await sql`
      SELECT * FROM companions WHERE user_id = ${userId}
      ORDER BY created_at DESC LIMIT 1
    `
    return res.status(200).json(rows[0] || null)
  }

  if (req.method === 'POST') {
    const { name, gender, role } = req.body
    const rows = await sql`
      INSERT INTO companions (user_id, name, gender, role)
      VALUES (${userId}, ${name}, ${gender}, ${role})
      RETURNING *
    `
    return res.status(201).json(rows[0])
  }

  if (req.method === 'PATCH') {
    const { id, ...fields } = req.body
    const allowed = ['name', 'gender', 'role']
    const updates = Object.fromEntries(Object.entries(fields).filter(([k]) => allowed.includes(k)))
    if (!Object.keys(updates).length) return res.status(400).json({ error: 'No valid fields' })

    const setClause = Object.keys(updates).map((k, i) => `${k} = $${i + 3}`).join(', ')
    const values = [id, userId, ...Object.values(updates)]
    const rows = await sql(`UPDATE companions SET ${setClause} WHERE id = $1 AND user_id = $2 RETURNING *`, values)
    return res.status(200).json(rows[0])
  }

  res.status(405).end()
}
