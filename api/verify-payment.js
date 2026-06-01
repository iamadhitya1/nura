import crypto from 'crypto'
import { createClerkClient } from '@clerk/backend'
import { createClient } from '@supabase/supabase-js'

const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY })
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).end()

  let userId
  try {
    const payload = await clerk.verifyToken(token)
    userId = payload.sub
  } catch {
    return res.status(401).end()
  }

  const { paymentId, linkId, referenceId, linkStatus, signature, plan } = req.body

  // Verify Razorpay signature
  // Signature = HMAC-SHA256 of "linkId|referenceId|linkStatus|paymentId" with key secret
  const secret = process.env.RAZORPAY_KEY_SECRET
  const payload_str = `${linkId}|${referenceId}|${linkStatus}|${paymentId}`
  const expected = crypto.createHmac('sha256', secret).update(payload_str).digest('hex')

  if (expected !== signature) {
    return res.status(400).json({ error: 'Invalid signature' })
  }

  const expiresAt = plan === 'yearly'
    ? new Date(Date.now() + 365 * 86400 * 1000).toISOString()
    : new Date(Date.now() + 31 * 86400 * 1000).toISOString()

  const { error } = await supabase
    .from('subscriptions')
    .upsert({
      user_id: userId,
      razorpay_subscription_id: paymentId,
      plan,
      status: 'active',
      expires_at: expiresAt,
    }, { onConflict: 'user_id' })

  if (error) return res.status(500).json({ error: error.message })
  res.status(200).json({ ok: true })
}
