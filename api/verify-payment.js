import crypto from 'crypto'
import { neon } from '@neondatabase/serverless'
import { authenticate } from './_auth.js'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  let userId
  try { userId = await authenticate(req) } catch { return res.status(401).end() }

  const { paymentId, linkId, referenceId, linkStatus, signature, plan } = req.body

  const secret = process.env.RAZORPAY_KEY_SECRET
  const payload_str = `${linkId}|${referenceId}|${linkStatus}|${paymentId}`
  const expected = crypto.createHmac('sha256', secret).update(payload_str).digest('hex')
  if (expected !== signature) return res.status(400).json({ error: 'Invalid signature' })

  const expiresAt = plan === 'yearly'
    ? new Date(Date.now() + 365 * 86400 * 1000).toISOString()
    : new Date(Date.now() + 31 * 86400 * 1000).toISOString()

  await sql`
    INSERT INTO subscriptions (user_id, razorpay_subscription_id, plan, status, expires_at)
    VALUES (${userId}, ${paymentId}, ${plan}, 'active', ${expiresAt})
    ON CONFLICT (user_id) DO UPDATE SET
      razorpay_subscription_id = ${paymentId}, plan = ${plan},
      status = 'active', expires_at = ${expiresAt}
  `
  res.status(200).json({ ok: true })
}
