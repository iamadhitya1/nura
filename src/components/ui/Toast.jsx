import { useEffect, useState } from 'react'

const ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
}

const COLORS = {
  success: '#10b981',
  error:   '#ef4444',
  info:    '#7c3aed',
  warning: '#f59e0b',
}

export default function Toast({ id, message, type = 'info', onRemove }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setLeaving(true)
      setTimeout(() => onRemove(id), 300)
    }, 3200)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 16px',
      borderRadius: 14,
      background: 'rgba(20,20,36,0.95)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.1)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      minWidth: 200,
      maxWidth: 320,
      animation: leaving ? 'toast-out 0.3s ease forwards' : 'toast-in 0.3s ease forwards',
    }}>
      <span style={{
        width: 24, height: 24, borderRadius: '50%',
        background: COLORS[type],
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
      }}>
        {ICONS[type]}
      </span>
      <span style={{ fontSize: 14, color: '#f0f0ff', fontWeight: 500 }}>{message}</span>
    </div>
  )
}
