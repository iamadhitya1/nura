const MOOD_PATTERNS = {
  excited:  /\b(excited|amazing|wonderful|yay|wow|incredible|awesome|thrilled|ecstatic|fantastic|omg|!!)\b/i,
  playful:  /\b(haha|lol|lmao|funny|joke|laugh|hilarious|teasing|wink|😂|😜|😝|🤭)\b/i,
  caring:   /\b(sorry|sad|hard|difficult|hurt|miss|pain|tough|struggling|depressed|anxious|worried|care|support)\b/i,
  warm:     /\b(love|adore|cherish|appreciate|grateful|thank|beautiful|sweet|kind|heart|❤️|💕|🥰)\b/i,
  thinking: /\b(think|consider|wonder|perhaps|maybe|ponder|reflect|analyze|curious|interesting|hmm)\b/i,
  calm:     /\b(calm|peace|relax|serene|gentle|breathe|okay|alright|fine|stable|balanced)\b/i,
}

export function detectMood(text) {
  for (const [mood, pattern] of Object.entries(MOOD_PATTERNS)) {
    if (pattern.test(text)) return mood
  }
  return 'happy'
}

export const MOODS = ['happy', 'excited', 'playful', 'caring', 'warm', 'thinking', 'calm']
