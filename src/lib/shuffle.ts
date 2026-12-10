import { cacheLife } from 'next/cache'

/** How long a shuffled order stays the same (cached pages may keep it longer). */
const SHUFFLE_WINDOW_S = 4 * 60 * 60 // 4 hours

/**
 * Seed for random list orders, constant within the current time window.
 * Cached with a matching `cacheLife`, which also bounds the lifetime of any
 * cached page that renders a shuffled list, so the order rotates server-side.
 */
export async function getShuffleSeed() {
	'use cache'
	cacheLife({ revalidate: SHUFFLE_WINDOW_S, expire: 7 * 24 * 60 * 60 })
	return Math.floor(Date.now() / (SHUFFLE_WINDOW_S * 1000))
}

/** Small deterministic PRNG (mulberry32), returns floats in [0, 1). */
const seededRandom = (seed: number) => {
	let state = seed >>> 0
	return () => {
		state = (state + 0x6d2b79f5) >>> 0
		let t = state
		t = Math.imul(t ^ (t >>> 15), t | 1)
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

/** Fisher–Yates shuffle with a seeded PRNG; returns a new array. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
	const random = seededRandom(seed)
	const result = [...items]
	for (let i = result.length - 1; i > 0; i -= 1) {
		const j = Math.floor(random() * (i + 1))
		;[result[i], result[j]] = [result[j], result[i]]
	}
	return result
}
