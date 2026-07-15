import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { SignInButton, SignUpButton, useUser } from '@clerk/clerk-react'
import Avatar from '../components/ui/Avatar'

const FEATURES = [
  { icon: '🧠', title: 'Remembers you', desc: 'Your companion learns from every conversation and keeps growing.' },
  { icon: '💜', title: 'Truly yours', desc: 'Name them, choose their personality, make the relationship yours.' },
  { icon: '🔥', title: 'Daily streaks', desc: 'Build a habit of connection. Your streak grows every day you chat.' },
  { icon: '✨', title: 'Always there', desc: 'Any time, any mood. Your companion never judges, always listens.' },
]

export default function LandingPage() {
  const { isSignedIn, isLoaded } = useUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoaded && isSignedIn) navigate('/chat', { replace: true })
  }, [isSignedIn, isLoaded])

  if (!isLoaded) return null

  return (
    <div style={{
      height: '100%', overflowY: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '0 20px',
      position: 'relative', zIndex: 1,
    }}>
      <div style={{ width: '100%', maxWidth: 440, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

        {/* Nav */}
        <nav style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0' }}>
          <img src="/logo.svg" alt="Nura" style={{ height: 30 }} />
          <SignInButton mode="modal">
            <button className="btn-ghost" style={{ padding: '8px 20px', fontSize: 14 }}>Sign in</button>
          </SignInButton>
        </nav>

        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '40px 0 32px', animation: 'fadeUp 0.6s ease' }}>
          <div style={{ marginBottom: 24, animation: 'float 4s ease-in-out infinite' }}>
            <Avatar gender="girl" mood="happy" size={110} />
          </div>

          <h1 style={{
            margin: '0 0 16px',
            fontSize: 'clamp(32px, 8vw, 44px)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: 'var(--color-text)',
          }}>
            A companion who<br />
            <span className="text-gradient">actually gets you</span>
          </h1>

          <p style={{
            margin: '0 0 32px',
            fontSize: 16,
            color: 'var(--color-text-muted)',
            lineHeight: 1.6,
            maxWidth: 340,
          }}>
            An AI friend, partner, mentor, or therapist — shaped around who you are. Always present, never judging.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
            <SignUpButton mode="modal">
              <button className="btn-primary" style={{ fontSize: 16, padding: '14px 36px', width: '100%', maxWidth: 280 }}>
                Meet your companion →
              </button>
            </SignUpButton>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-faint)' }}>
              Free to start · No credit card required
            </p>
          </div>
        </div>

        {/* Companion previews */}
        <div style={{
          display: 'flex', gap: 16, padding: '8px 0 32px',
          justifyContent: 'center', flexWrap: 'wrap',
          animation: 'fadeUp 0.6s ease 0.1s both',
        }}>
          {[
            { gender: 'girl', mood: 'happy',    label: 'Luna', role: 'Best Friend' },
            { gender: 'boy',  mood: 'calm',     label: 'Kai',  role: 'Mentor' },
            { gender: 'girl', mood: 'caring',   label: 'Nova', role: 'Therapist' },
            { gender: 'boy',  mood: 'playful',  label: 'Axel', role: 'Study Buddy' },
          ].map(c => (
            <div key={c.label} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              padding: '14px 16px', borderRadius: 20,
              background: 'var(--color-surface)', border: '1px solid var(--color-border)',
              cursor: 'default',
            }}>
              <Avatar gender={c.gender} mood={c.mood} size={56} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text)' }}>{c.label}</span>
              <span style={{ fontSize: 11, color: 'var(--color-text-faint)' }}>{c.role}</span>
            </div>
          ))}
        </div>

        {/* Features */}
        <div style={{
          width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: 12, paddingBottom: 32,
          animation: 'fadeUp 0.6s ease 0.2s both',
        }}>
          {FEATURES.map(f => (
            <div key={f.title} className="card" style={{ padding: '16px' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4, color: 'var(--color-text)' }}>{f.title}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Pro teaser */}
        <div style={{
          width: '100%', marginBottom: 32, padding: '20px',
          borderRadius: 20,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(236,72,153,0.1))',
          border: '1px solid rgba(124,58,237,0.3)',
          animation: 'fadeUp 0.6s ease 0.3s both',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>✦</span>
            <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--color-text)' }}>Nura Pro</span>
            <span style={{ fontSize: 12, color: 'var(--color-text-faint)' }}>from ₹399/mo</span>
          </div>
          <ul style={{ margin: 0, padding: '0 0 0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {['Unlimited messages', 'All relationship types (partner, therapist, mentor…)', 'Multiple companions', 'Priority responses'].map(item => (
              <li key={item} style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-faint)', marginBottom: 8 }}>
          © 2025 Rewrite Labs · Made with 💜 by M Adhitya
        </p>
        <p style={{ textAlign: 'center', fontSize: 12, paddingBottom: 32 }}>
          <Link to="/legal" style={{ color: 'var(--color-text-faint)' }}>Privacy &amp; Terms</Link>
          {' · '}
          <a href="mailto:rewritelabshq@gmail.com?subject=Nura%20Support" style={{ color: 'var(--color-text-faint)' }}>Contact</a>
        </p>
      </div>
    </div>
  )
}
