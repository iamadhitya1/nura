import { useEffect, useRef } from 'react'

const MOOD_CONFIG = {
  happy:    { eyeY: 52, mouthD: 'M 38 62 Q 50 74 62 62', brow: 0,   blush: true,  eyeShape: 'normal' },
  excited:  { eyeY: 50, mouthD: 'M 35 60 Q 50 78 65 60', brow: -3,  blush: true,  eyeShape: 'wide' },
  playful:  { eyeY: 52, mouthD: 'M 38 64 Q 50 72 62 58', brow: 2,   blush: false, eyeShape: 'wink' },
  caring:   { eyeY: 54, mouthD: 'M 40 64 Q 50 70 60 64', brow: 3,   blush: true,  eyeShape: 'soft' },
  warm:     { eyeY: 52, mouthD: 'M 38 63 Q 50 73 62 63', brow: 0,   blush: true,  eyeShape: 'normal' },
  thinking: { eyeY: 52, mouthD: 'M 42 66 Q 50 64 58 62', brow: 4,   blush: false, eyeShape: 'squint' },
  calm:     { eyeY: 54, mouthD: 'M 40 65 Q 50 68 60 65', brow: 1,   blush: false, eyeShape: 'half' },
}

function getConfig(mood) {
  return MOOD_CONFIG[mood] || MOOD_CONFIG.happy
}

export default function Avatar({ gender = 'girl', mood = 'happy', size = 80, className = '', animate = false }) {
  const cfg = getConfig(mood)
  const isGirl = gender === 'girl'

  const hairColor = isGirl ? '#7c3aed' : '#4c1d95'
  const skinColor = '#fcd7a1'
  const skinDark   = '#f5bc7c'
  const eyeColor   = '#2d1b69'

  const leftEyeX = 40, rightEyeX = 60, eyeY = cfg.eyeY
  const eyeRY = cfg.eyeShape === 'wide' ? 7 : cfg.eyeShape === 'half' ? 3 : cfg.eyeShape === 'squint' ? 3.5 : 5.5
  const eyeRX = cfg.eyeShape === 'squint' ? 6 : 5

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 110"
      className={className}
      style={{ filter: 'drop-shadow(0 4px 16px rgba(124,58,237,0.3))', transition: 'all 0.4s ease', ...(animate ? { animation: 'mood-swap 0.4s ease' } : {}) }}
    >
      {/* Neck */}
      <rect x="42" y="88" width="16" height="14" rx="4" fill={skinColor} />

      {/* Head */}
      <ellipse cx="50" cy="54" rx="34" ry="38" fill={skinColor} />

      {/* Ear */}
      <ellipse cx="16" cy="56" rx="5" ry="7" fill={skinColor} />
      <ellipse cx="84" cy="56" rx="5" ry="7" fill={skinColor} />
      <ellipse cx="16" cy="56" rx="3" ry="5" fill={skinDark} />
      <ellipse cx="84" cy="56" rx="3" ry="5" fill={skinDark} />

      {/* Hair */}
      {isGirl ? (
        <>
          <ellipse cx="50" cy="22" rx="34" ry="20" fill={hairColor} />
          <path d="M 16 30 Q 8 55 14 80" stroke={hairColor} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M 84 30 Q 92 55 86 80" stroke={hairColor} strokeWidth="8" fill="none" strokeLinecap="round" />
          <ellipse cx="50" cy="20" rx="34" ry="16" fill={hairColor} />
          <path d="M 26 16 Q 50 6 74 16 Q 84 24 84 36 Q 70 20 50 18 Q 30 20 16 36 Q 16 24 26 16" fill={hairColor} />
        </>
      ) : (
        <>
          <ellipse cx="50" cy="24" rx="32" ry="18" fill={hairColor} />
          <path d="M 24 24 Q 22 40 18 52" stroke={hairColor} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M 76 24 Q 78 40 82 52" stroke={hairColor} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M 18 30 Q 50 18 82 30 Q 78 22 50 16 Q 22 22 18 30" fill={hairColor} />
        </>
      )}

      {/* Eyebrows */}
      <path
        d={`M ${leftEyeX-9} ${eyeY - 12 - cfg.brow} Q ${leftEyeX} ${eyeY - 15 - cfg.brow} ${leftEyeX+9} ${eyeY - 12 - cfg.brow}`}
        stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round"
      />
      <path
        d={`M ${rightEyeX-9} ${eyeY - 12 - cfg.brow} Q ${rightEyeX} ${eyeY - 15 - cfg.brow} ${rightEyeX+9} ${eyeY - 12 - cfg.brow}`}
        stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round"
      />

      {/* Eyes */}
      {cfg.eyeShape === 'wink' ? (
        <>
          <ellipse cx={leftEyeX} cy={eyeY} rx={eyeRX} ry={eyeRY} fill={eyeColor} style={{ animation: 'blink 4s ease-in-out infinite' }} />
          <path d={`M ${rightEyeX-6} ${eyeY} Q ${rightEyeX} ${eyeY+5} ${rightEyeX+6} ${eyeY}`} stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={leftEyeX}  cy={eyeY} rx={eyeRX} ry={eyeRY} fill={eyeColor} style={{ animation: 'blink 4s ease-in-out infinite' }} />
          <ellipse cx={rightEyeX} cy={eyeY} rx={eyeRX} ry={eyeRY} fill={eyeColor} style={{ animation: 'blink 4s ease-in-out infinite 0.1s' }} />
        </>
      )}

      {/* Eye shine */}
      {cfg.eyeShape !== 'wink' && (
        <>
          <circle cx={leftEyeX+2}  cy={eyeY-2} r="1.5" fill="white" />
          <circle cx={rightEyeX+2} cy={eyeY-2} r="1.5" fill="white" />
        </>
      )}

      {/* Nose */}
      <path d="M 48 64 Q 50 67 52 64" stroke={skinDark} strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* Mouth */}
      <path d={cfg.mouthD} stroke="#c0504d" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Blush */}
      {cfg.blush && (
        <>
          <ellipse cx="30" cy="68" rx="8" ry="4" fill="rgba(255,150,130,0.3)" />
          <ellipse cx="70" cy="68" rx="8" ry="4" fill="rgba(255,150,130,0.3)" />
        </>
      )}

      {/* Girl accessory: small flower / bow */}
      {isGirl && (
        <g transform="translate(74, 12)">
          <circle cx="0" cy="0" r="4" fill="#ec4899" opacity="0.8" />
          <circle cx="5" cy="-3" r="3" fill="#f9a8d4" opacity="0.8" />
          <circle cx="5" cy="3" r="3" fill="#f9a8d4" opacity="0.8" />
        </g>
      )}
    </svg>
  )
}
