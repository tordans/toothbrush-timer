import type { Brushing, FamilyState, Kid, Slot } from './schema'

export function activeKids(state: FamilyState): Kid[] {
  return Object.values(state.kids)
    .filter((kid) => !kid.deleted)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
}

export function brushingsFor(
  state: FamilyState,
  kidId: string,
  date: string,
  slot: Slot,
): Brushing[] {
  return Object.values(state.brushings).filter(
    (b) => !b.deleted && b.kidId === kidId && b.date === date && b.slot === slot,
  )
}

export function isBrushed(state: FamilyState, kidId: string, date: string, slot: Slot): boolean {
  return brushingsFor(state, kidId, date, slot).length > 0
}

/** Floss is on unless a parent turned it off for this child. */
export function flossesFor(kid: Kid | undefined): boolean {
  return kid?.floss !== false
}

export function isFlossed(state: FamilyState, kidId: string, date: string): boolean {
  return brushingsFor(state, kidId, date, 'evening').some((b) => b.flossed)
}
