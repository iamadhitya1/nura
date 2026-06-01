import { useState } from 'react'

export default function MemoryModal({ memories, onAdd, onRemove, onClose }) {
  const [input, setInput] = useState('')

  function handleAdd() {
    const text = input.trim()
    if (!text) return
    onAdd(text)
    setInput('')
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{
        width: '100%', maxWidth: 480,
        background: 'var(--color-bg-2)',
        border: '1px solid var(--color-border)',
        borderRadius: '24px 24px 0 0',
        padding: '24px 20px 32px',
        animation: 'slideUp 0.35s cubic-bezier(0.34,1.2,0.64,1)',
        maxHeight: '80vh', display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        {/* Handle */}
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--color-border)', margin: '0 auto -8px' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--color-text)' }}>
            🧠 Memories ({memories.length})
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--color-text-muted)', padding: 4 }}>×</button>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
          Your companion remembers these details about you. Auto-extracted from conversations, or add your own.
        </p>

        {/* Add memory */}
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Add a memory..."
            style={{
              flex: 1, padding: '10px 14px', borderRadius: 12,
              background: 'var(--color-surface)', border: '1px solid var(--color-border)',
              color: 'var(--color-text)', fontSize: 14, fontFamily: 'var(--font-sans)', outline: 'none',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--color-primary-light)' }}
            onBlur={e => { e.target.style.borderColor = 'var(--color-border)' }}
          />
          <button onClick={handleAdd} className="btn-primary" style={{ padding: '10px 16px', fontSize: 13 }}>Add</button>
        </div>

        {/* Memory list */}
        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {memories.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--color-text-faint)', fontSize: 13, padding: '20px 0' }}>
              No memories yet. Keep chatting!
            </p>
          )}
          {memories.map(m => (
            <div key={m.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 14px', borderRadius: 12,
              background: 'var(--color-surface)', border: '1px solid var(--color-border)',
              gap: 8,
            }}>
              <span style={{ fontSize: 13.5, color: 'var(--color-text)', flex: 1, lineHeight: 1.4 }}>
                {m.source === 'auto' ? '✦ ' : '📝 '}{m.content}
              </span>
              <button onClick={() => onRemove(m.id)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--color-text-faint)', fontSize: 16, padding: 2, flexShrink: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => { e.target.style.color = '#ef4444' }}
              onMouseLeave={e => { e.target.style.color = 'var(--color-text-faint)' }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
