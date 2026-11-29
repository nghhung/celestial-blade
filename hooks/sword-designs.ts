// Four hand-drawn sword designs, each pointing along +x with its pommel at the origin and about
// 160 units long. Everything is plain paths, so a sword stays a kilobyte or so and a flock of
// twenty is still light.

/** Draws a part once, then again flipped over the blade's axis. */
const both = (part: string): string => `${part}<g transform="scale(1 -1)">${part}</g>`

// Thanh Phong (Jade Wind): slim jade blade with glowing runes, gold wing guard, a jade tassel streaming from the pommel.
const JADE_SWORD = `
  <path d="M0 0 C-30 9 -52 -7 -84 9 C-62 13 -40 4 -18 9" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <path d="M0 0 C-26 -6 -46 6 -70 -4" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
  <path d="M44 -6 L136 -5 L160 0 L136 5 L44 6 Z" fill="#d4edf1" stroke="#38bdf8" stroke-width="1"/>
  <path d="M50 0 L146 0" stroke="#38bdf8" stroke-width="2.6" opacity="0.8"/>
  <path d="M56 -2.5v5M64 -2.5l3 5M72 -2.5v5M80 -2.5l3 5M88 -2.5v5M96 -2.5l3 5M104 -2.5v5M112 -2.5l3 5M120 -2.5v5" stroke="#9ff3ff" stroke-width="1.2" fill="none"/>
  ${both('<path d="M42 -3 C36 -12 30 -20 18 -25 C27 -15 28 -9 36 -4 Z" fill="#f4c85a" stroke="#a87a1c" stroke-width="0.8"/>')}
  <rect x="8" y="-3" width="26" height="6" rx="2" fill="#1f6f78"/>
  <path d="M14 -3v6M20 -3v6M26 -3v6" stroke="#38bdf8" stroke-width="1" opacity="0.7"/>
  <circle cx="39" cy="0" r="3.4" fill="#5ff2e6" stroke="#f4c85a" stroke-width="1"/>
  <circle cx="4" cy="0" r="4.4" fill="#f4c85a" stroke="#a87a1c" stroke-width="0.8"/>`

// Tử Tiêu (Purple Thunder): sharp angular violet blade with zig-zag lightning wrapped around it.
const VIOLET_SWORD = `
  <path d="M44 -8 L94 -11 L116 -6 L160 0 L116 6 L94 11 L44 8 Z" fill="#3b2468" stroke="#c084fc" stroke-width="1.2"/>
  <path d="M50 0 L152 0" stroke="#a855f7" stroke-width="1.8"/>
  <path d="M94 -11 L104 -3 L94 0 L104 3 L94 11" fill="none" stroke="#7c3aed" stroke-width="1"/>
  <path d="M48 -13 L66 -3 L60 -3 L80 9 L74 9 L96 -9 L106 3 L100 3 L126 -8" fill="none" stroke="#a855f7" stroke-width="4" stroke-linejoin="round" opacity="0.35"/>
  <path d="M48 -13 L66 -3 L60 -3 L80 9 L74 9 L96 -9 L106 3 L100 3 L126 -8" fill="none" stroke="#f3e8ff" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M60 11 L70 4 L66 4 L82 -8" fill="none" stroke="#e9d5ff" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M42 -17 L52 -5 L52 5 L42 17 L33 8 L33 -8 Z" fill="#b9a6d9" stroke="#7c3aed" stroke-width="1"/>
  <rect x="10" y="-3.5" width="24" height="7" rx="1.5" fill="#2a1a4a"/>
  <path d="M-8 0 L-2 -6 L4 0 L-2 6 Z" fill="#c4b5fd" stroke="#7c3aed" stroke-width="1"/>`

// Hỏa Linh (Fire Spirit): a blade that ripples like a phoenix flame, with embers drifting behind it.
const FIRE_SWORD = `
  <circle cx="-6" cy="8" r="1.8" fill="#fde047"/><circle cx="-26" cy="-7" r="1.4" fill="#fb923c"/>
  <circle cx="-48" cy="6" r="1.6" fill="#fde047"/><circle cx="-70" cy="-9" r="1.2" fill="#fb923c"/>
  <circle cx="22" cy="-14" r="1.3" fill="#fde047"/><circle cx="108" cy="-17" r="1.5" fill="#fde047"/>
  <circle cx="138" cy="16" r="1.3" fill="#fb923c"/><circle cx="-92" cy="3" r="1" fill="#fde047"/>
  <path d="M44 -9 C60 -17 74 3 90 -11 C104 -21 118 -3 134 -13 C148 -17 162 -5 176 0 C162 5 148 17 134 13 C118 3 104 21 90 11 C74 -3 60 17 44 9 Z" fill="#ef4444" opacity="0.4"/>
  <path d="M44 -5 C60 -12 74 4 90 -8 C104 -16 118 -2 134 -10 C146 -14 158 -4 170 0 C158 4 146 12 134 10 C118 2 104 14 90 8 C74 -4 60 12 44 5 Z" fill="#f97316" stroke="#fde047" stroke-width="1"/>
  <path d="M50 0 C66 -4 78 4 94 -2 C110 -7 124 1 140 -4 C152 -6 160 -2 166 0 C158 2 150 6 140 4 C124 1 110 7 94 2 C78 -2 66 6 50 0 Z" fill="#fde047" opacity="0.9"/>
  ${both('<path d="M42 -3 C34 -14 26 -22 14 -26 C24 -12 27 -7 36 -2 Z" fill="#fbbf24" stroke="#b91c1c" stroke-width="0.8"/>')}
  <rect x="8" y="-3.4" width="26" height="6.8" rx="2" fill="#7f1d1d"/>
  <path d="M14 -3.4v6.8M20 -3.4v6.8M26 -3.4v6.8" stroke="#fbbf24" stroke-width="1" opacity="0.6"/>
  <circle cx="4" cy="0" r="4.6" fill="#fbbf24" stroke="#b91c1c" stroke-width="0.8"/>`

// Vạn Kiếm (Ten Thousand Swords, holy gold): majestic blade standing in a gold halo ring behind the hilt.
const GOLD_SWORD = `
  <circle cx="30" cy="0" r="27" fill="none" stroke="#eab308" stroke-width="1.6" opacity="0.9"/>
  <circle cx="30" cy="0" r="19" fill="none" stroke="#fde68a" stroke-width="1" opacity="0.7"/>
  ${both('<path d="M30 -27 L33 -36 L36 -27 Z" fill="#fde68a" opacity="0.8"/>')}
  <path d="M44 -7 L136 -6 L162 0 L136 6 L44 7 Z" fill="#fff3b8" stroke="#eab308" stroke-width="1.2"/>
  <path d="M48 0 L150 0" stroke="#ffffff" stroke-width="2.4" opacity="0.9"/>
  <path d="M60 -3h30M60 3h30" stroke="#eab308" stroke-width="0.8" opacity="0.7"/>
  ${both('<path d="M40 -4 C30 -8 28 -16 36 -20 C34 -14 38 -10 44 -8 Z" fill="#eab308" stroke="#a87a1c" stroke-width="0.8"/>')}
  <rect x="8" y="-3" width="26" height="6" rx="2" fill="#f5e7b0"/>
  <circle cx="38" cy="0" r="3.4" fill="#ffffff" stroke="#eab308" stroke-width="1"/>
  <circle cx="4" cy="0" r="4.4" fill="#eab308" stroke="#a87a1c" stroke-width="0.8"/>`

/** Sword art by colour id, drawn in the shared local frame (pointing +x, pommel at the origin). */
export const SWORD_DESIGNS: Record<string, string> = {
  jade: JADE_SWORD,
  violet: VIOLET_SWORD,
  fire: FIRE_SWORD,
  gold: GOLD_SWORD,
}
