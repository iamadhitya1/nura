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

  const { subscriptionId, plan } = req.body
  if (!subscriptionId || !plan) return res.status(400).end()

  const expiresAt = plan === 'yearly'
    ? new Date(Date.now() + 365 * 86400 * 1000).toISOString()
    : new Date(Date.now() + 31 * 86400 * 1000).toISOString()

  const { error } = await supabase
    .from('subscriptions')
    .upsert({
      user_id: userId,
      razorpay_subscription_id: subscriptionId,
      plan,
      status: 'active',
      expires_at: expiresAt,
    }, { onConflict: 'user_id' })

  if (error) return res.status(500).json({ error: error.message })
  res.status(200).json({ ok: true })
}
