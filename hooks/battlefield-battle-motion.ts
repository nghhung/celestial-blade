// How the riders move in /battle, shared by the fight simulation (where a rider is when it fires or is hit) and the
// timeline (which animates the same motion). Riders charge from their V formations to the middle line and hold there.

export type Side = 'left' | 'right'

/** Seconds from the start. */
export const CHARGE_START = 0.8
export const CHARGE_SECONDS = 2.7
/** How far each host's riders run toward the middle, in pixels. The V tips sit 380 apart, so this is contact. */
export const CONTACT_OFFSET = 185

/** The sideways shift of a host's riders at second `time` of the fight, positive toward the middle. */
export const chargeShift = (side: Side, time: number): number => {
  const progress = Math.min(1, Math.max(0, (time - CHARGE_START) / CHARGE_SECONDS))

  return (side === 'left' ? 1 : -1) * CONTACT_OFFSET * progress
}
