import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser, useAuth } from '@clerk/clerk-react'
import { useCompanion } from '../hooks/useCompanion'
import { useMessages } from '../hooks/useMessages'
import { useMemories } from '../hooks/useMemories'
import { useStreak } from '../hooks/useStreak'
import { usePro } from '../hooks/usePro'
import { useMessageLimit } from '../hooks/useMessageLimit'
import { useToast } from '../context/ToastContext'
import { detectMood } from '../lib/moodEngine'
import { extractMemories } from '../lib/memoryExtractor'
import { buildSystemPrompt, getRoleLabel } from '../lib/systemPrompt'
import Avatar from '../components/ui/Avatar'
import MessageList from '../components/chat/MessageList'
import MessageInput from '../components/chat/MessageInput'
import QuickActions from '../components/chat/QuickActions'
import SettingsDrawer from '../components/settings/SettingsDrawer'
import ProBadge from '../components/ui/ProBadge'

const FREE_LIMIT = 20

export default function ChatPage() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const { companion, loading: cLoading } = useCompanion()
  const { isPro, loading: proLoading } = usePro()
  const { messages, loading: mLoading, addMessage, clearAll } = useMessages(companion?.id)
  const { memories, rawMemories, add: addMemory, addBatch, remove: removeMemory } = useMemories(companion?.id)
  const { streak, tick } = useStreak(companion?.id)
  const { canSend, remaining, increment } = useMessageLimit(isPro)

  const [isTyping, setIsTyping] = useState(false)
  const [mood, setMood] = useState('happy')
  const [prevMood, setPrevMood] = useState('happy')
  const [showSettings, setShowSettings] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [showProModal, setShowProModal] = useState(false)
  const [moodAnimate, setMoodAnimate] = useState(false)
  const hasGreeted = useRef(false)

  const loading = cLoading || proLoading || mLoading

  // Redirect to onboarding if no companion
  useEffect(() => {
    if (!cLoading && !companion) navigate('/onboarding', { replace: true })
  }, [companion, cLoading])

  // Apply role-specific theme
  useEffect(() => {
    const root = document.documentElement
    if (companion?.role === 'partner') root.classList.add('role-partner')
    else root.classList.remove('role-partner')
    return () => root.classList.remove('role-partner')
  }, [companion?.role])

  // Welcome back greeting
  useEffect(() => {
    if (hasGreeted.current || loading || !companion || messages.length > 0) return
    hasGreeted.current = true
    sendGreeting()
  }, [loading, companion, messages.length])

  async function sendGreeting() {
    const hour = new Date().getHours()
    const timeGreet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 21 ? 'Good evening' : 'Hey'
    const greetPrompt = `[Send a warm ${timeGreet} greeting to ${user?.firstName || 'me'} to start our conversation. Keep it natural, brief, and true to your personality.]`
    await sendToAPI(greetPrompt, true)
  }

  function changeMood(newMood) {
    if (newMood === mood) return
    setPrevMood(mood)
    setMood(newMood)
    setMoodAnimate(true)
    setTimeout(() => setMoodAnimate(false), 500)
  }

  async function sendToAPI(userContent, isGreeting = false) {
    const systemPrompt = buildSystemPrompt({
      companion,
      userName: user?.firstName || 'friend',
      memories,
    })

    const apiMessages = isGreeting ? [] : messages.slice(-14).map(m => ({ role: m.role, content: m.content }))
    if (!isGreeting) apiMessages.push({ role: 'user', content: userContent })

    setIsTyping(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({
          system: systemPrompt,
          messages: isGreeting ? [{ role: 'user', content: userContent }] : apiMessages,
          userId: user?.id,
          isPro,
        }),
      })

      if (res.status === 429) {
        toast.show("You've hit the daily limit. Upgrade to Pro for unlimited messages!", 'warning')
        return
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        console.error('API error', res.status, errData)
        throw new Error(errData.detail || errData.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      const content = data.choices?.[0]?.message?.content || ''
      const responseMood = detectMood(content)
      changeMood(responseMood)

      const aiMsg = {
        id: `tmp-ai-${Date.now()}`,
        role: 'assistant',
        content,
        mood: responseMood,
        companion_id: companion.id,
        user_id: user.id,
        created_at: new Date().toISOString(),
      }
      addMessage(aiMsg)

      // Persist AI message
      fetch('/api/save-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${await getToken()}` },
        body: JSON.stringify({ message: aiMsg }),
      }).catch(() => {})

    } catch (err) {
      console.error('sendToAPI failed:', err.message)
      toast.show(`Error: ${err.message}`, 'error')
    } finally {
      setIsTyping(false)
    }
  }

  const handleSend = useCallback(async (text) => {
    if (!canSend && !isPro) {
      setShowProModal(true)
      return
    }

    // Optimistic user message
    const userMsg = {
      id: `tmp-user-${Date.now()}`,
      role: 'user',
      content: text,
      companion_id: companion.id,
      user_id: user.id,
      created_at: new Date().toISOString(),
    }
    addMessage(userMsg)

    // Auto-extract memories
    const extracted = extractMemories(text)
    if (extracted.length) addBatch(extracted)

    // Increment usage + streak
    await increment()
    tick()

    // Persist user message
    fetch('/api/save-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${await getToken()}` },
      body: JSON.stringify({ message: userMsg }),
    }).catch(() => {})

    await sendToAPI(text)
  }, [canSend, isPro, companion, user, messages, memories, addMessage, addBatch, increment, tick])

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid var(--color-primary)', borderTopColor: 'transparent', animation: 'spin-slow 0.8s linear infinite' }} />
      </div>
    )
  }

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-bg)',
      }}>
        <div style={{ position: 'relative', animation: moodAnimate ? 'mood-swap 0.4s ease' : 'none' }}>
          <Avatar gender={companion?.gender} mood={mood} size={46} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
              <img src="/favicon.svg" alt="" style={{ width: 20, height: 20, flexShrink: 0 }} />
              {companion?.name}
            </span>
            {isPro && <ProBadge />}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            <span style={{ fontSize: 12, color: 'var(--color-text-faint)' }}>
              {getRoleLabel(companion?.role)} · {MOOD_LABELS[mood] || 'Happy'}
            </span>
          </div>
        </div>

        {/* Streak */}
        {streak?.count > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '4px 10px', borderRadius: 100,
            background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
            fontSize: 13, fontWeight: 700, color: '#f59e0b',
          }}>
            🔥 {streak.count}
          </div>
        )}

        {/* Message counter (free) */}
        {!isPro && (
          <div style={{
            display: 'flex', alignItems: 'center',
            padding: '4px 10px', borderRadius: 100,
            background: remaining <= 5 ? 'rgba(239,68,68,0.1)' : 'var(--color-surface)',
            border: `1px solid ${remaining <= 5 ? 'rgba(239,68,68,0.3)' : 'var(--color-border)'}`,
            fontSize: 12, color: remaining <= 5 ? '#ef4444' : 'var(--color-text-faint)',
          }}>
            {remaining}/{FREE_LIMIT}
          </div>
        )}

        <button onClick={() => setShowSettings(true)} style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'var(--color-surface)', border: '1px solid var(--color-border)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, color: 'var(--color-text-muted)', transition: 'all 0.15s',
        }}>
          ⚙
        </button>
      </header>

      {/* Messages */}
      <MessageList
        messages={messages}
        isTyping={isTyping}
        companionName={companion?.name}
      />

      {/* Quick actions (shown when chat is empty) */}
      {messages.length === 0 && !isTyping && (
        <QuickActions onSelect={handleSend} disabled={isTyping} />
      )}

      {/* Limit warning */}
      {!isPro && remaining <= 5 && remaining > 0 && (
        <div style={{
          padding: '8px 16px',
          background: 'rgba(239,68,68,0.08)',
          borderTop: '1px solid rgba(239,68,68,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 12, color: '#fca5a5' }}>
            {remaining} message{remaining !== 1 ? 's' : ''} left today
          </span>
          <button onClick={() => setShowProModal(true)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 700, color: '#f59e0b', fontFamily: 'var(--font-sans)',
          }}>
            Upgrade →
          </button>
        </div>
      )}

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        disabled={isTyping || (!canSend && !isPro)}
        placeholder={!canSend && !isPro ? "Daily limit reached — upgrade for more" : `Message ${companion?.name || ''}...`}
      />

      {/* Settings */}
      {showSettings && (
        <SettingsDrawer
          companion={companion}
          userName={user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'you'}
          streak={streak}
          isPro={isPro}
          memories={memories}
          rawMemories={rawMemories}
          onAddMemory={addMemory}
          onRemoveMemory={removeMemory}
          onClearChat={() => { clearAll(); toast.show('Chat cleared', 'success') }}
          onResetAll={() => { clearAll(); navigate('/onboarding', { replace: true }) }}
          onUpgrade={() => { setShowSettings(false); setShowProModal(true) }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Pro upgrade modal */}
      {showProModal && (
        <ProModal onClose={() => setShowProModal(false)} />
      )}
    </div>
  )
}

function ProModal({ onClose }) {
  const { user } = useUser()
  const toast = useToast()

  function checkout(plan) {
    const link = plan === 'monthly'
      ? import.meta.env.VITE_PAYMENT_LINK_MONTHLY
      : import.meta.env.VITE_PAYMENT_LINK_YEARLY

    if (!link) { toast.show('Payment link not configured', 'error'); return }

    const name  = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || ''
    const email = user?.emailAddresses?.[0]?.emailAddress || ''
    const params = new URLSearchParams()
    if (name)  params.set('name', name)
    if (email) params.set('email', email)

    window.location.href = `${link}?${params.toString()}`
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 800,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{
        width: '100%', maxWidth: 480,
        background: 'var(--color-bg-2)',
        border: '1px solid var(--color-border)',
        borderRadius: '28px 28px 0 0',
        padding: '28px 24px 40px',
        animation: 'slideUp 0.35s cubic-bezier(0.34,1.2,0.64,1)',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--color-border)', margin: '0 auto 24px' }} />

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 800, color: 'var(--color-text)' }}>Nura Pro</h2>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--color-text-muted)' }}>Unlock the full companion experience</p>
        </div>

        <ul style={{ margin: '0 0 28px', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['Unlimited messages every day', '✓'],
            ['All relationship types — partner, therapist, mentor, sibling, study buddy', '✓'],
            ['Multiple companions', '✓'],
            ['Priority AI responses', '✓'],
          ].map(([text, check]) => (
            <li key={text} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--color-primary-light)', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>{check}</span>
              <span style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{text}</span>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button className="btn-primary" onClick={() => checkout('monthly')} style={{ width: '100%', fontSize: 16, padding: '14px' }}>
            Monthly — ₹399/mo
          </button>
          <button className="btn-ghost" onClick={() => checkout('yearly')} style={{
            width: '100%', fontSize: 16, padding: '14px',
            borderColor: 'var(--color-primary-light)', color: 'var(--color-primary-light)',
          }}>
            Yearly — ₹2,999/yr <span style={{ fontSize: 12, opacity: 0.7 }}>save 37%</span>
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-faint)', marginTop: 16 }}>
          Cancel anytime · Secure payment via Razorpay
        </p>
      </div>
    </div>
  )
}

const MOOD_LABELS = {
  happy: 'Happy', excited: 'Excited', playful: 'Playful',
  caring: 'Caring', warm: 'Warm', thinking: 'Thinking', calm: 'Calm',
}
