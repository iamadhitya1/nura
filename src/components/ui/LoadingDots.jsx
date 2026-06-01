export default function LoadingDots({ color = 'var(--color-primary-light)', size = 8 }) {
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: size, height: size, borderRadius: '50%',
          background: color, display: 'inline-block',
          animation: `typing-dot 1.2s ease-in-out infinite`,
          animationDelay: `${i * 0.15}s`,
        }} />
      ))}
    </span>
  )
}
