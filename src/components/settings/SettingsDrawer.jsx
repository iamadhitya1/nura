import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import { useTheme } from '../../context/ThemeContext'
import { getRoleLabel } from '../../lib/systemPrompt'
import ProBadge from '../ui/ProBadge'
import MemoryModal from './MemoryModal'

export default function SettingsDrawer({
  companion, userName, streak, isPro,
  memories, rawMemories, onAddMemory, onRemoveMemory,
  onClearChat, onResetAll, onUpgrade, onClose,
}) {
  const { signOut } = useClerk()
  const { theme, toggle } = useTheme()
  const [showMemories, setShowMemories] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  function exportChat() {
    const text = memories.join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${companion?.name || 'nura'}-memories.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div style={{
        position: 'fixed', inset: 0, zIndex: 500,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      }} onClick={onClose} />

      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '85%', maxWidth: 340,
        background: 'var(--color-bg-2)',
        borderLeft: '1px solid var(--color-border)',
        zIndex: 600,
        display: 'flex', flexDirection: 'column',
        animation: 'fadeIn 0.25s ease',
        overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 20px 12px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Settings</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--color-text-muted)', padding: 4 }}>×</button>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0 }}>

          {/* Companion Info */}
          <Section title="Companion">
            <Row label="Name" value={companion?.name || '—'} />
            <Row label="Gender" value={companion?.gender === 'girl' ? '👧 Girl' : '👦 Boy'} />
            <Row label="Relationship" value={getRoleLabel(companion?.role)} />
          </Section>

          {/* Streak */}
          {streak && (
            <Section title="Stats">
              <Row label="🔥 Streak" value={`${streak.count} day${streak.count !== 1 ? 's' : ''}`} />
              <Row label="💬 Total messages" value={streak.total_messages || 0} />
            </Section>
          )}

          {/* Memories */}
          <Section title="Memory">
            <button className="btn-ghost" style={{ width: '100%', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 12 }}
              onClick={() => setShowMemories(true)}>
              <span>🧠 View memories</span>
              <span style={{ color: 'var(--color-text-faint)', fontSize: 13 }}>{memories.length}</span>
            </button>
          </Section>

          {/* Plan */}
          <Section title="Plan">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>
                {isPro ? 'Pro' : 'Free (20 msg/day)'}
              </span>
              {isPro ? <ProBadge /> : (
                <button className="btn-primary" style={{ padding: '6px 16px', fontSize: 13 }} onClick={onUpgrade}>
                  Upgrade ✦
                </button>
              )}
            </div>
          </Section>

          {/* Appearance */}
          <Section title="Appearance">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>Theme</span>
              <button onClick={toggle} className="btn-ghost" style={{ padding: '6px 16px', fontSize: 13 }}>
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          </Section>

          {/* Account */}
          <Section title="Account">
            <div style={{ padding: '4px 0', fontSize: 13, color: 'var(--color-text-muted)' }}>
              Signed in as <strong style={{ color: 'var(--color-text)' }}>{userName}</strong>
            </div>
            <button className="btn-ghost" style={{ width: '100%', marginTop: 8, fontSize: 13, padding: '9px 14px', borderRadius: 12 }}
              onClick={() => signOut()}>
              Sign out
            </button>
          </Section>

          {/* Support */}
          <Section title="Support">
            <a
              href="mailto:rewritelabshq@gmail.com?subject=Nura%20Support"
              className="btn-ghost"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', fontSize: 13, padding: '9px 14px', borderRadius: 12, textDecoration: 'none', marginBottom: 8 }}
            >
              ✉️ Contact Support
            </a>
            <Link
              to="/legal"
              onClick={onClose}
              className="btn-ghost"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', fontSize: 13, padding: '9px 14px', borderRadius: 12, textDecoration: 'none' }}
            >
              📄 Privacy &amp; Terms
            </Link>
          </Section>

          {/* Danger Zone */}
          <Section title="Data" danger>
            {confirmClear ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-ghost" style={{ flex: 1, fontSize: 13 }} onClick={() => setConfirmClear(false)}>Cancel</button>
                <button style={{ flex: 1, padding: '9px', borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-sans)' }}
                  onClick={() => { onClearChat(); setConfirmClear(false) }}>Clear</button>
              </div>
            ) : (
              <button className="btn-ghost" style={{ width: '100%', fontSize: 13, color: '#ef4444', borderColor: '#ef444433' }}
                onClick={() => setConfirmClear(true)}>
                🗑 Clear chat history
              </button>
            )}
            {confirmReset ? (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn-ghost" style={{ flex: 1, fontSize: 13 }} onClick={() => setConfirmReset(false)}>Cancel</button>
                <button style={{ flex: 1, padding: '9px', borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-sans)' }}
                  onClick={() => { onResetAll(); setConfirmReset(false) }}>Reset</button>
              </div>
            ) : (
              <button className="btn-ghost" style={{ width: '100%', marginTop: 8, fontSize: 13, color: '#ef4444', borderColor: '#ef444433' }}
                onClick={() => setConfirmReset(true)}>
                ⚠️ Reset everything
              </button>
            )}
          </Section>
        </div>
      </div>

      {showMemories && (
        <MemoryModal
          memories={rawMemories}
          onAdd={onAddMemory}
          onRemove={onRemoveMemory}
          onClose={() => setShowMemories(false)}
        />
      )}
    </>
  )
}

function Section({ title, children, danger }) {
  return (
    <div style={{
      padding: '16px 20px',
      borderBottom: '1px solid var(--color-border)',
    }}>
      <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: danger ? '#ef4444' : 'var(--color-text-faint)' }}>
        {title}
      </p>
      {children}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
      <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--color-text)', fontWeight: 600 }}>{value}</span>
    </div>
  )
}
