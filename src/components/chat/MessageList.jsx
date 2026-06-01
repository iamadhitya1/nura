import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

function DateSeparator({ date }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 20px', margin: '4px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
      <span style={{ fontSize: 11, color: 'var(--color-text-faint)', fontWeight: 600, whiteSpace: 'nowrap' }}>{date}</span>
      <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
    </div>
  )
}

function groupByDate(messages) {
  const groups = []
  let lastDate = null
  for (const msg of messages) {
    const d = new Date(msg.created_at)
    const today = new Date()
    const yesterday = new Date(Date.now() - 86400000)
    let label
    if (d.toDateString() === today.toDateString()) label = 'Today'
    else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday'
    else label = d.toLocaleDateString([], { month: 'short', day: 'numeric' })

    if (label !== lastDate) { groups.push({ type: 'date', label }); lastDate = label }
    groups.push({ type: 'message', msg })
  }
  return groups
}

export default function MessageList({ messages, isTyping, companionName }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const items = groupByDate(messages)

  return (
    <div style={{
      flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
      paddingTop: 8, paddingBottom: 8,
    }}>
      {items.map((item, i) =>
        item.type === 'date'
          ? <DateSeparator key={`d-${i}`} date={item.label} />
          : <MessageBubble
              key={item.msg.id}
              message={item.msg}
              isUser={item.msg.role === 'user'}
              companionName={companionName}
            />
      )}
      {isTyping && <TypingIndicator companionName={companionName} />}
      <div ref={bottomRef} style={{ height: 1 }} />
    </div>
  )
}
