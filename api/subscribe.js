import { neon } from '@neondatabase/serverless'
import { verifyToken } from '@clerk/backend'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).end()

  let userId
  try {
    const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY })
    userId = payload.sub
  } catch {
    return res.status(401).end()
  }

  const { subscriptionId, plan } = req.body
  if (!subscriptionId || !plan) return res.status(400).end()

  const expiresAt = plan === 'yearly'
    ? new Date(Date.now() + 365 * 86400 * 1000).toISOString()
    : new Date(Date.now() + 31 * 86400 * 1000).toISOString()

  await sql`
    INSERT INTO subscriptions (user_id, razorpay_subscription_id, plan, status, expires_at)
    VALUES (${userId}, ${subscriptionId}, ${plan}, 'active', ${expiresAt})
    ON CONFLICT (user_id) DO UPDATE SET
      razorpay_subscription_id = ${subscriptionId}, plan = ${plan},
      status = 'active', expires_at = ${expiresAt}
  `
  res.status(200).json({ ok: true })
}
