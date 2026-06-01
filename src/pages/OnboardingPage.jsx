import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { useCompanion } from '../hooks/useCompanion'
import { usePro } from '../hooks/usePro'
import { ALL_ROLES, FREE_ROLES, PRO_ROLES } from '../lib/systemPrompt'
import { useToast } from '../context/ToastContext'
import Avatar from '../components/ui/Avatar'
import ProBadge from '../components/ui/ProBadge'

const TOTAL_STEPS = 4

export default function OnboardingPage() {
  const { user } = useUser()
  const { create } = useCompanion()
  const { isPro } = usePro()
  const navigate = useNavigate()
  const toast = useToast()

  const [step, setStep] = useState(0)
  const [userName, setUserName] = useState(user?.firstName || '')
  const [compName, setCompName] = useState('')
  const [gender, setGender] = useState('')
  const [role, setRole] = useState('')
  const [saving, setSaving] = useState(false)

  const previewMood = role === 'partner' ? 'warm' : role === 'therapist' ? 'caring' : role === 'mentor' ? 'thinking' : 'happy'

  async function finish() {
    setSaving(true)
    const { error } = await create({
      name: compName,
      gender,
      role,
    })
    if (!error) {
      navigate('/chat', { replace: true })
    } else {
      console.error('Companion create error:', error)
      toast.show(`Error: ${error.message || 'Could not create companion. Check Supabase RLS policies.'}`, 'error')
      setSaving(false)
    }
  }

  function next() {
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1)
    else finish()
  }

  function back() { if (step > 0) setStep(s => s - 1) }

  const canNext = [
    userName.trim().length > 0,
    compName.trim().length > 0,
    gender !== '',
    role !== '',
  ][step]

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>

      {/* Progress bar */}
      <div style={{ padding: '20px 24px 0', display: 'flex', gap: 6 }}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i <= step ? 'var(--color-primary)' : 'var(--color-border)',
            transition: 'background 0.3s ease',
          }} />
        ))}
      </div>

      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        padding: '32px 24px 24px',
        overflowY: 'auto',
        animation: 'fadeUp 0.4s ease',
        key: step,
      }}>

        {/* Step 0 — Your name */}
        {step === 0 && (
          <StepWrapper title="What should your companion call you?" subtitle="They'll use your name throughout your conversations.">
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
              <Avatar gender="girl" mood="happy" size={90} animate />
            </div>
            <input
              autoFocus
              value={userName}
              onChange={e => setUserName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && canNext && next()}
              placeholder="Your name"
              style={inputStyle}
              onFocus={e => { e.target.style.borderColor = 'var(--color-primary-light)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--color-border)' }}
            />
          </StepWrapper>
        )}

        {/* Step 1 — Companion name */}
        {step === 1 && (
          <StepWrapper title="Name your companion" subtitle="Give them a name that feels right to you.">
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
              <Avatar gender={gender || 'girl'} mood="playful" size={90} animate />
            </div>
            <input
              autoFocus
              value={compName}
              onChange={e => setCompName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && canNext && next()}
              placeholder="e.g. Luna, Kai, Nova..."
              style={inputStyle}
              onFocus={e => { e.target.style.borderColor = 'var(--color-primary-light)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--color-border)' }}
            />
            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-faint)', marginTop: 8 }}>
              Popular: Luna · Kai · Nova · Axel · Mira · Leo
            </p>
          </StepWrapper>
        )}

        {/* Step 2 — Gender */}
        {step === 2 && (
          <StepWrapper title="How should they present?" subtitle="This shapes their voice and appearance.">
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
              {[
                { key: 'girl', label: 'She / Her', emoji: '👧' },
                { key: 'boy',  label: 'He / Him',  emoji: '👦' },
              ].map(g => (
                <button
                  key={g.key}
                  onClick={() => setGender(g.key)}
                  style={{
                    flex: 1, maxWidth: 160,
                    padding: '24px 16px',
                    borderRadius: 20,
                    border: `2px solid ${gender === g.key ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    background: gender === g.key ? 'var(--color-primary-glow)' : 'var(--color-surface)',
                    cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
                    transition: 'all 0.2s',
                    boxShadow: gender === g.key ? '0 0 0 4px var(--color-primary-glow)' : 'none',
                  }}
                >
                  <Avatar gender={g.key} mood="happy" size={72} />
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>{g.label}</span>
                </button>
              ))}
            </div>
          </StepWrapper>
        )}

        {/* Step 3 — Role */}
        {step === 3 && (
          <StepWrapper
            title={`What is ${compName || 'your companion'} to you?`}
            subtitle="This defines the heart of your relationship."
          >
            {/* Avatar preview */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <Avatar gender={gender || 'girl'} mood={previewMood} size={80} animate />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ALL_ROLES.map(r => {
                const isFree = FREE_ROLES.includes(r.key)
                const locked  = !isFree && !isPro
                const selected = role === r.key

                return (
                  <button
                    key={r.key}
                    onClick={() => !locked && setRole(r.key)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: 16,
                      border: `1.5px solid ${selected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      background: selected ? 'rgba(124,58,237,0.12)' : locked ? 'rgba(255,255,255,0.02)' : 'var(--color-surface)',
                      cursor: locked ? 'not-allowed' : 'pointer',
                      opacity: locked ? 0.6 : 1,
                      transition: 'all 0.2s',
                      boxShadow: selected ? '0 0 0 3px var(--color-primary-glow)' : 'none',
                    }}
                  >
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>{r.label}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {isFree && <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600, background: 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: 100 }}>FREE</span>}
                      {locked && <ProBadge />}
                      {selected && <span style={{ color: 'var(--color-primary-light)', fontSize: 16 }}>✓</span>}
                    </div>
                  </button>
                )
              })}
            </div>

            {!isPro && (
              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-faint)', marginTop: 12, lineHeight: 1.5 }}>
                Unlock all relationships with <strong style={{ color: 'var(--color-primary-light)' }}>Nura Pro</strong>
              </p>
            )}
          </StepWrapper>
        )}
      </div>

      {/* Navigation */}
      <div style={{ padding: '12px 24px 32px', display: 'flex', gap: 12 }}>
        {step > 0 && (
          <button className="btn-ghost" onClick={back} style={{ flex: '0 0 auto', padding: '12px 24px' }}>
            ← Back
          </button>
        )}
        <button
          className="btn-primary"
          onClick={next}
          disabled={!canNext || saving}
          style={{ flex: 1 }}
        >
          {saving ? 'Creating...' : step === TOTAL_STEPS - 1 ? `Meet ${compName || 'them'} →` : 'Continue →'}
        </button>
      </div>
    </div>
  )
}

function StepWrapper({ title, subtitle, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 800, lineHeight: 1.2, color: 'var(--color-text)' }}>
          {title}
        </h2>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--color-text-muted)' }}>{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '14px 18px',
  borderRadius: 16,
  border: '1.5px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-text)',
  fontSize: 16,
  fontFamily: 'var(--font-sans)',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
}
