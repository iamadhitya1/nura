import { useNavigate } from 'react-router-dom'

const S = {
  page: { minHeight: '100%', overflowY: 'auto', padding: '20px 20px 60px', maxWidth: 640, margin: '0 auto' },
  back: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-text-muted)', textDecoration: 'none', marginBottom: 20 },
  h1: { fontSize: 24, fontWeight: 800, margin: '0 0 4px', color: 'var(--color-text)' },
  meta: { fontSize: 12, color: 'var(--color-text-faint)', marginBottom: 32 },
  section: { marginBottom: 36 },
  h2: { fontSize: 15, fontWeight: 700, color: 'var(--color-text)', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--color-border)' },
  h3: { fontSize: 13, fontWeight: 700, color: 'var(--color-text)', marginTop: 16, marginBottom: 6 },
  p: { fontSize: 13.5, color: 'var(--color-text-muted)', lineHeight: 1.7, marginBottom: 8 },
  ul: { paddingLeft: 20, margin: '0 0 8px' },
  li: { fontSize: 13.5, color: 'var(--color-text-muted)', lineHeight: 1.7, marginBottom: 4 },
  a: { color: 'var(--color-primary)' },
  contactBox: { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 14, padding: 16, marginTop: 8 },
}

function P({ children }) { return <p style={S.p}>{children}</p> }
function H3({ children }) { return <h3 style={S.h3}>{children}</h3> }

export default function LegalPage() {
  const navigate = useNavigate()

  return (
    <div style={S.page}>
      <a href="#" onClick={e => { e.preventDefault(); navigate(-1) }} style={S.back}>← Back</a>

      <h1 style={S.h1}>Legal</h1>
      <p style={S.meta}>Nura · Rewrite Labs · Last updated July 2026</p>

      <div style={S.section}>
        <h2 style={S.h2}>Privacy Policy</h2>
        <P>Nura is a product of Rewrite Labs. This policy explains what data we collect and how it's used.</P>

        <H3>What we collect</H3>
        <ul style={S.ul}>
          <li style={S.li}><strong>Account data</strong> — your name and email via Clerk (our authentication provider).</li>
          <li style={S.li}><strong>Conversations & memories</strong> — chat messages and the memories your companion extracts from them are stored in our database so your companion remembers you across sessions.</li>
          <li style={S.li}><strong>Payment data</strong> — processed entirely by Razorpay. We never see or store your card details.</li>
          <li style={S.li}><strong>Usage data</strong> — streaks and message counts, used to enforce free-tier limits.</li>
        </ul>

        <H3>How we use it</H3>
        <ul style={S.ul}>
          <li style={S.li}>To generate your companion's replies (sent to Groq for AI processing) and to personalize them using your stored memories.</li>
          <li style={S.li}>To authenticate you and manage your subscription status.</li>
          <li style={S.li}>We do not sell or share your conversations or personal data with third parties for advertising.</li>
        </ul>

        <H3>Third-party services</H3>
        <ul style={S.ul}>
          <li style={S.li}><strong>Clerk</strong> (authentication) — <a href="https://clerk.com/legal/privacy" target="_blank" rel="noopener noreferrer" style={S.a}>clerk.com/legal/privacy</a></li>
          <li style={S.li}><strong>Groq</strong> (AI inference) — governed by Groq's terms; messages are processed to generate replies.</li>
          <li style={S.li}><strong>Razorpay</strong> (payments) — <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" style={S.a}>razorpay.com/privacy</a></li>
        </ul>

        <H3>Data retention & deletion</H3>
        <P>You can clear your chat history or reset your companion entirely at any time from Settings. To delete your account and all associated data, email <strong>rewritelabshq@gmail.com</strong> — processed within 7 business days.</P>
      </div>

      <div style={S.section}>
        <h2 style={S.h2}>Terms &amp; Conditions</h2>
        <P>By using Nura, you agree to these terms. If you do not agree, please do not use the service.</P>

        <H3>Eligibility</H3>
        <P>You must be at least 18 years old to use Nura.</P>

        <H3>Not a substitute for professional help</H3>
        <P>Nura is an AI companion for conversation and companionship. It is <strong>not a licensed therapist, counselor, or medical professional</strong>, and nothing it says is medical, psychological, or professional advice. If you are in crisis or need professional support, please contact a qualified professional or local emergency services.</P>

        <H3>Subscriptions & billing</H3>
        <ul style={S.ul}>
          <li style={S.li}>Free plan includes 20 messages/day. Pro is billed monthly (₹399) or yearly (₹2,999) via Razorpay.</li>
          <li style={S.li}>Subscriptions auto-renew. Cancel anytime — Pro access continues until the end of the current billing period.</li>
          <li style={S.li}><strong>Grandfathered pricing:</strong> your subscription price is locked in for as long as it stays active, even if prices increase for new subscribers.</li>
        </ul>

        <H3>Acceptable use</H3>
        <P>You may not use Nura for unlawful purposes, to harass others, or to attempt to abuse or reverse-engineer the service.</P>

        <H3>Limitation of liability</H3>
        <P>Nura is provided "as is." Rewrite Labs is not liable for outcomes arising from conversations with your companion. Our total liability is limited to the amount you paid in the 30 days prior to a claim.</P>

        <H3>Changes to terms</H3>
        <P>We may update these terms; continued use after changes constitutes acceptance.</P>
      </div>

      <div style={S.section}>
        <h2 style={S.h2}>Refund Policy</h2>
        <P>We offer a <strong>7-day money-back guarantee</strong> on all Nura Pro subscriptions.</P>
        <H3>How to request a refund</H3>
        <P>Email <a href="mailto:rewritelabshq@gmail.com" style={S.a}>rewritelabshq@gmail.com</a> within 7 days of purchase with the subject "Refund Request — Nura", your registered email, and payment date. Refunds are processed within 5–7 business days via Razorpay.</P>
        <H3>Cancellations</H3>
        <P>Cancelling stops future billing immediately; Pro access continues until the end of the current paid period. Past charges are non-refundable after the 7-day window.</P>
      </div>

      <div style={S.section}>
        <h2 style={S.h2}>Contact Us</h2>
        <P>For support, questions, or refund requests:</P>
        <div style={S.contactBox}>
          <P><strong>Email:</strong> <a href="mailto:rewritelabshq@gmail.com?subject=Nura%20Support" style={S.a}>rewritelabshq@gmail.com</a></P>
          <P><strong>Product:</strong> Nura by Rewrite Labs</P>
          <P><strong>Response time:</strong> within 2 business days</P>
        </div>
      </div>
    </div>
  )
}
