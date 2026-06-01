import LoadingDots from '../ui/LoadingDots'

export default function TypingIndicator({ companionName }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: '4px 16px', animation: 'fadeUp 0.3s ease' }}>
      <div style={{
        padding: '12px 16px',
        borderRadius: '20px 20px 20px 4px',
        background: 'var(--color-ai-bubble)',
        border: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <LoadingDots />
      </div>
    </div>
  )
}
