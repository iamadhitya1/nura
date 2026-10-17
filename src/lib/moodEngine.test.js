import { describe, it, expect } from 'vitest'
import { detectMood, MOODS } from './moodEngine'

describe('detectMood', () => {
  it('detects excited from enthusiastic language', () => {
    expect(detectMood('This is amazing, I am so excited!!')).toBe('excited')
  })

  it('detects playful from laughter markers', () => {
    expect(detectMood('haha that is hilarious')).toBe('playful')
  })

  it('detects caring from words about struggle', () => {
    expect(detectMood('I had a really hard day, feeling anxious')).toBe('caring')
  })

  it('detects warm from affectionate language', () => {
    expect(detectMood('I really appreciate you, thank you so much')).toBe('warm')
  })

  it('detects thinking from reflective language', () => {
    expect(detectMood('I wonder if this is the right approach, let me think')).toBe('thinking')
  })

  it('detects calm from relaxed language', () => {
    expect(detectMood('feeling calm and at peace today')).toBe('calm')
  })

  it('falls back to happy when no pattern matches', () => {
    expect(detectMood('The train leaves at 9am tomorrow')).toBe('happy')
  })

  it('is case-insensitive', () => {
    expect(detectMood('I AM SO EXCITED')).toBe('excited')
  })

  it('returns the first matching mood when text matches multiple patterns', () => {
    // "excited" pattern is checked before "warm" in MOOD_PATTERNS order
    expect(detectMood('I love this, it is amazing!')).toBe('excited')
  })

  it('exports all moods including the happy fallback', () => {
    expect(MOODS).toContain('happy')
    expect(MOODS).toHaveLength(7)
  })
})
