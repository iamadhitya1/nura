export default function ProBadge({ style = {} }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '2px 8px', borderRadius: 100,
      background: 'linear-gradient(135deg, #f59e0b, #ec4899)',
      fontSize: 10, fontWeight: 700, color: '#fff',
      letterSpacing: '0.05em',
      ...style,
    }}>
      ✦ PRO
    </span>
  )
}
