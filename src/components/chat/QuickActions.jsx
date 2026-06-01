const ACTIONS = [
  { label: '👋 Hey', prompt: 'Hey! How are you doing?' },
  { label: '😄 Random fact', prompt: 'Tell me something surprising or fun!' },
  { label: '🌧 Vent', prompt: 'I need to get something off my chest...' },
  { label: '💪 Motivate', prompt: 'I need some motivation right now.' },
  { label: '😂 Make me laugh', prompt: 'Say something funny!' },
  { label: '🤗 Cheer up', prompt: "I'm feeling a bit down, can you cheer me up?" },
]

export default function QuickActions({ onSelect, disabled }) {
  return (
    <div style={{
      display: 'flex', gap: 8, padding: '8px 16px',
      overflowX: 'auto', scrollbarWidth: 'none',
    }}>
      {ACTIONS.map(a => (
        <button
          key={a.label}
          disabled={disabled}
          onClick={() => onSelect(a.prompt)}
          style={{
            flexShrink: 0,
            padding: '7px 14px',
            borderRadius: 100,
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            fontSize: 13,
            fontWeight: 500,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            transition: 'all 0.15s',
            whiteSpace: 'nowrap',
            fontFamily: 'var(--font-sans)',
          }}
          onMouseEnter={e => { if (!disabled) e.target.style.background = 'var(--color-surface-hover)' }}
          onMouseLeave={e => { e.target.style.background = 'var(--color-surface)' }}
        >
          {a.label}
        </button>
      ))}
    </div>
  )
}
