'use client'

import React, { useEffect, useState } from 'react'

type Props = {
  children: React.ReactNode[]
  /** Number of items to show. Defaults to all. */
  limit?: number | null
  /** Pick a random selection in the browser (the server renders the first items). */
  shuffle?: boolean | null
  className?: string
}

const shuffledIndexes = (length: number) => {
  const indexes = Array.from({ length }, (_, index) => index)
  for (let i = indexes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[indexes[i], indexes[j]] = [indexes[j], indexes[i]]
  }
  return indexes
}

/**
 * List that optionally shows a random selection of its items, like the
 * `orderby: rand` queries of the WordPress site. Randomising happens after
 * hydration so the statically rendered HTML stays stable.
 */
export function ShuffleList({ children, limit, shuffle, className }: Props) {
  const count = limit ? Math.min(limit, children.length) : children.length
  const [order, setOrder] = useState<number[]>(() =>
    Array.from({ length: count }, (_, index) => index),
  )

  useEffect(() => {
    if (!shuffle) return
    const frame = requestAnimationFrame(() =>
      setOrder(shuffledIndexes(children.length).slice(0, count)),
    )
    return () => cancelAnimationFrame(frame)
  }, [shuffle, children.length, count])

  return <ul className={className}>{order.map((index) => children[index])}</ul>
}
