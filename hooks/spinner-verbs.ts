// Waiting words in the cultivation register. The engine adds the trailing ellipsis itself.
export const SPINNER_VERBS: readonly string[] = [
  'Đang vận chuyển chu thiên (Circulating the Heavenly Cycle)',
  'Đang ngộ đạo chân kinh (Comprehending the True Scripture)',
  'Đang ngưng tụ kiếm khí (Condensing Sword Qi)',
  'Đang khai mở linh thức (Awakening the Spirit Sense)',
  'Đang luyện hóa đan dược (Refining the Elixir)',
  'Đang diễn hóa kiếm trận (Unfolding the Sword Array)',
]

/** The same turn always gets the same verb, so the line does not flicker between redraws. */
export const verbFor = (requestId: string): string => {
  let hash = 0
  for (const char of requestId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }

  return SPINNER_VERBS[hash % SPINNER_VERBS.length] ?? 'Đang vận chuyển chu thiên (Circulating the Heavenly Cycle)'
}
