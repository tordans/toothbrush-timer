import { type Animal, ANIMALS } from '@/features/family/schema'

const KEY = 'animal-bag'

/**
 * "Fair" chance for the random button: every animal comes once before any comes again, like
 * drawing from a bag. The bag lives on this device only. Never returns `current`.
 */
export function drawAnimal(current: Animal): Animal {
  let bag: Animal[] = []
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (Array.isArray(stored)) bag = stored.filter((a): a is Animal => ANIMALS.includes(a))
  } catch {
    // a broken bag is simply refilled
  }
  // All animals go into the bag. The animal of the moment stays in it for later; when it is the only
  // one left, it counts as drawn and the bag is filled anew.
  if (bag.every((a) => a === current)) bag = shuffle([...ANIMALS])
  const next = bag.find((a) => a !== current) as Animal
  localStorage.setItem(KEY, JSON.stringify(bag.filter((a) => a !== next)))
  return next
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j] as T, a[i] as T]
  }
  return a
}
