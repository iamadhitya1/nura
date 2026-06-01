import { useState, useRef, useEffect } from 'react'

export default function MessageInput({ onSend, disabled, placeholder }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)

  useEffect(() => {
    if (!disabled && textareaRef.current) textareaRef.current.focus()
  }, [disabled])

  function autoResize() {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }

  function handleChange(e) {
    setValue(e.target.value)
    autoResize()
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const text = value.trim()
    if (!text || disabled) return
    onSend(text)
    setValue('')
    if (textareaRef.current) { textareaRef.current.style.height = 'auto' }
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end', gap: 10,
      padding: '10px 16px 16px',
      background: 'var(--color-bg)',
      borderTop: '1px solid var(--color-border)',
    }}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder || 'Message...'}
        rows={1}
        style={{
          flex: 1,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 20,
          padding: '10px 16px',
          fontSize: 14.5,
          color: 'var(--color-text)',
          fontFamily: 'var(--font-sans)',
          resize: 'none',
          outline: 'none',
          lineHeight: 1.5,
          maxHeight: 120,
          transition: 'border-color 0.2s',
        }}
        onFocus={e => { e.target.style.borderColor = 'var(--color-primary-light)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--color-border)' }}
      />
      <button
        onClick={submit}
        disabled={!value.trim() || disabled}
        style={{
          width: 42, height: 42,
          borderRadius: '50%',
          border: 'none',
          background: value.trim() && !disabled
            ? 'linear-gradient(135deg, var(--color-primary), #6d28d9)'
            : 'var(--color-surface)',
          color: value.trim() && !disabled ? '#fff' : 'var(--color-text-faint)',
          cursor: value.trim() && !disabled ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          transition: 'all 0.2s',
          boxShadow: value.trim() && !disabled ? '0 4px 16px var(--color-primary-glow)' : 'none',
          fontSize: 18,
        }}
      >
        ↑
      </button>
    </div>
  )
}
