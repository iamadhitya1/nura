import { useState } from 'react'

const REACTIONS = ['❤️', '😂', '🤯', '👏', '🥺', '✨']

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function MessageBubble({ message, isUser, companionName }) {
  const [reaction, setReaction] = useState(null)
  const [showReactions, setShowReactions] = useState(false)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        gap: 8,
        padding: '3px 16px',
        animation: 'fadeUp 0.3s ease both',
      }}
      onDoubleClick={() => !isUser && setShowReactions(r => !r)}
    >
      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', gap: 3 }}>
        {/* Bubble */}
        <div style={{
          padding: '11px 15px',
          borderRadius: isUser ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
          background: isUser
            ? 'linear-gradient(135deg, var(--color-primary), #6d28d9)'
            : 'var(--color-ai-bubble)',
          border: isUser ? 'none' : '1px solid var(--color-border)',
          color: isUser ? '#fff' : 'var(--color-text)',
          fontSize: 14.5,
          lineHeight: 1.55,
          wordBreak: 'break-word',
          boxShadow: isUser ? '0 4px 16px var(--color-primary-glow)' : 'none',
          position: 'relative',
        }}>
          {message.content}
          {reaction && (
            <span style={{
              position: 'absolute', bottom: -8, right: isUser ? 4 : 'auto', left: isUser ? 'auto' : 4,
              fontSize: 14, background: 'var(--color-bg-2)', borderRadius: 100, padding: '0 4px',
              border: '1px solid var(--color-border)',
            }}>
              {reaction}
            </span>
          )}
        </div>

        {/* Time */}
        <span style={{ fontSize: 10, color: 'var(--color-text-faint)', padding: '0 4px' }}>
          {formatTime(message.created_at)}
        </span>

        {/* Reaction picker (AI messages only) */}
        {showReactions && !isUser && (
          <div style={{
            display: 'flex', gap: 4, padding: '4px 8px',
            background: 'var(--color-bg-2)', border: '1px solid var(--color-border)',
            borderRadius: 100, animation: 'scaleIn 0.2s ease',
          }}>
            {REACTIONS.map(r => (
              <button key={r} onClick={() => { setReaction(r); setShowReactions(false) }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 2,
                  opacity: reaction === r ? 1 : 0.6, transition: 'all 0.15s',
                  transform: reaction === r ? 'scale(1.2)' : 'scale(1)',
                }}>
                {r}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
