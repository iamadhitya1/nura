import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  if (req.method === 'GET') {
    const { companionId } = req.query
    if (!companionId) return res.status(400).json({ error: 'Missing companionId' })
    const rows = await sql`
      SELECT * FROM memories
      WHERE companion_id = ${companionId} AND user_id = ${userId}
      ORDER BY created_at DESC LIMIT 20
    `
    return res.status(200).json(rows)
  }

  if (req.method === 'POST') {
    const { companionId, content, source, batch } = req.body
    if (!companionId) return res.status(400).json({ error: 'Missing companionId' })

    if (batch && Array.isArray(batch)) {
      if (!batch.length) return res.status(200).json([])
      const values = batch.flatMap(c => [userId, companionId, c, 'auto'])
      const placeholders = batch.map((_, i) => `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`).join(', ')
      const rows = await sql(`INSERT INTO memories (user_id, companion_id, content, source) VALUES ${placeholders} RETURNING *`, values)
      return res.status(201).json(rows)
    }

    const rows = await sql`
      INSERT INTO memories (user_id, companion_id, content, source)
      VALUES (${userId}, ${companionId}, ${content}, ${source || 'manual'})
      RETURNING *
    `
    return res.status(201).json(rows[0])
  }

  if (req.method === 'DELETE') {
    const { id } = req.query
    if (!id) return res.status(400).json({ error: 'Missing id' })
    await sql`DELETE FROM memories WHERE id = ${id} AND user_id = ${userId}`
    return res.status(200).json({ ok: true })
  }

  res.status(405).end()
}
