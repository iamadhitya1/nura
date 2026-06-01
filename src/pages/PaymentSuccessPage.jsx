import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useUser, useAuth } from '@clerk/clerk-react'

export default function PaymentSuccessPage() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [status, setStatus] = useState('verifying') // verifying | success | error

  useEffect(() => {
    if (!user) return
    verify()
  }, [user])

  async function verify() {
    const paymentId     = params.get('razorpay_payment_id')
    const linkId        = params.get('razorpay_payment_link_id')
    const referenceId   = params.get('razorpay_payment_link_reference_id')
    const linkStatus    = params.get('razorpay_payment_link_status')
    const signature     = params.get('razorpay_signature')
    const plan          = params.get('plan') || 'monthly'

    if (!paymentId || !signature || linkStatus !== 'paid') {
      setStatus('error')
      return
    }

    try {
      const token = await getToken()
      const res = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentId, linkId, referenceId, linkStatus, signature, plan }),
      })

      if (res.ok) {
        setStatus('success')
        setTimeout(() => navigate('/chat', { replace: true }), 2500)
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '0 24px', textAlign: 'center',
      position: 'relative', zIndex: 1,
    }}>
      {status === 'verifying' && (
        <>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            border: '3px solid var(--color-primary)',
            borderTopColor: 'transparent',
            animation: 'spin-slow 0.8s linear infinite',
            marginBottom: 20,
          }} />
          <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>Verifying payment…</h2>
          <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 14 }}>Just a second</p>
        </>
      )}

      {status === 'success' && (
        <div style={{ animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>✨</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 800 }}>
            Welcome to <span className="text-gradient">Nura Pro</span>!
          </h2>
          <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)', fontSize: 15 }}>
            Unlimited messages, all companions, all relationships. Taking you back…
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', borderRadius: 100,
            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)',
            color: '#10b981', fontWeight: 600, fontSize: 14,
          }}>
            ✓ Payment confirmed
          </div>
        </div>
      )}

      {status === 'error' && (
        <div style={{ animation: 'fadeUp 0.4s ease' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>Verification failed</h2>
          <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)', fontSize: 14, maxWidth: 300 }}>
            Your payment may still have gone through. Contact support if your Pro access isn't active.
          </p>
          <button className="btn-primary" onClick={() => navigate('/chat', { replace: true })}>
            Back to Nura
          </button>
        </div>
      )}
    </div>
  )
}
