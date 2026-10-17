import { describe, it, expect } from 'vitest'
import { extractMemories } from './memoryExtractor'

describe('extractMemories', () => {
  it('extracts a name', () => {
    expect(extractMemories('my name is Rahul')).toContain('Name: Rahul')
  })

  it('extracts an age', () => {
    expect(extractMemories("I'm 22 years old")).toContain('Age: 22')
  })

  it('extracts a location', () => {
    expect(extractMemories('I live in Ahmedabad')).toContain('Location: Ahmedabad')
  })

  it('extracts a favorite', () => {
    expect(extractMemories('my favorite color is blue.')).toContain('Favorite: blue')
  })

  it('extracts something the user loves', () => {
    expect(extractMemories('I love hiking on weekends.')).toContain('Loves: hiking on weekends')
  })

  it('extracts something the user dislikes', () => {
    expect(extractMemories('I hate waiting in traffic.')).toContain('Dislikes: waiting in traffic')
  })

  it('extracts a pet name', () => {
    expect(extractMemories('I have a dog named Bruno')).toContain('Pet: Bruno')
  })

  it('extracts multiple memories from one message', () => {
    const result = extractMemories("my name is Priya and I live in Mumbai")
    expect(result).toContain('Name: Priya')
    expect(result).toContain('Location: Mumbai')
    expect(result).toHaveLength(2)
  })

  it('returns an empty array when nothing matches', () => {
    expect(extractMemories('what time is it right now?')).toEqual([])
  })

  it('ignores matches that are too short to be meaningful', () => {
    // "I love u" -> captured value "u" is length 1, filtered out by the length > 1 check
    expect(extractMemories('I love u')).toEqual([])
  })
})
