// Waiting words in the cultivation register. The engine adds the trailing ellipsis itself.
export const SPINNER_VERBS: readonly string[] = [
  'Circulating the Heavenly Cycle',
  'Comprehending the True Scripture',
  'Condensing Sword Qi',
  'Awakening the Spirit Sense',
  'Refining the Elixir',
  'Unfolding the Sword Array',
]

/** The same turn always gets the same verb, so the line does not flicker between redraws. */
export const verbFor = (requestId: string): string => {
  let hash = 0
  for (const char of requestId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }

  return SPINNER_VERBS[hash % SPINNER_VERBS.length] ?? 'Circulating the Heavenly Cycle'
}
