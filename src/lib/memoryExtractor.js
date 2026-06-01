const PATTERNS = [
  { re: /\bmy name is\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/i,  prefix: 'Name' },
  { re: /\bi(?:'m| am)\s+(\d+)\s+years?\s+old/i,             prefix: 'Age' },
  { re: /\bi(?:'m| am)\s+(?:a\s+)?([a-z][\w\s]{2,24})/i,    prefix: 'Occupation' },
  { re: /\bi\s+(?:study|studied)\s+([a-z][\w\s]{2,30})/i,   prefix: 'Studies' },
  { re: /\bi\s+live\s+in\s+([A-Z][a-zA-Z\s,]{2,30})/i,     prefix: 'Location' },
  { re: /\bmy\s+(?:favorite|favourite)\s+\w+\s+is\s+(.+?)(?:\.|!|\?|$)/i, prefix: 'Favorite' },
  { re: /\bi\s+love\s+(.+?)(?:\.|!|\?|$)/i,                 prefix: 'Loves' },
  { re: /\bi\s+hate\s+(.+?)(?:\.|!|\?|$)/i,                 prefix: 'Dislikes' },
  { re: /\bmy\s+(birthday|bday)\s+is\s+(.+?)(?:\.|!|\?|$)/i, prefix: 'Birthday' },
  { re: /\bi\s+(?:have\s+a?\s+|own\s+a?\s+)?(?:dog|cat|pet)\s+(?:named?|called)\s+(\w+)/i, prefix: 'Pet' },
]

export function extractMemories(text) {
  const found = []
  for (const { re, prefix } of PATTERNS) {
    const m = re.exec(text)
    if (m) {
      const value = (m[2] || m[1]).trim()
      if (value.length > 1 && value.length < 60) {
        found.push(`${prefix}: ${value}`)
      }
    }
  }
  return found
}
