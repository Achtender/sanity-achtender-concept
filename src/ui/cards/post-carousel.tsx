'use client'

import React, { useEffect, useState } from 'react'

import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from '@/ui/primitives/carousel'
import { cn } from '@/lib/utils'

type Props = {
  items: React.ReactNode[]
  itemClassName?: string
  className?: string
  label?: string
}

/** Horizontal carousel with dot navigation (from the previous WpPostCarousel). */
export function PostCarousel({ items, itemClassName, className, label }: Props) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!api) return

    const updateCount = () => setCount(api.scrollSnapList().length)
    const handleSelect = () => setCurrent(api.selectedScrollSnap())

    updateCount()
    handleSelect()

    api.on('select', handleSelect)
    api.on('reInit', updateCount)
    api.on('reInit', handleSelect)

    return () => {
      api.off('select', handleSelect)
      api.off('reInit', updateCount)
      api.off('reInit', handleSelect)
    }
  }, [api])

  if (!items.length) {
    return <p className="text-sm text-muted-foreground">Keine Beiträge gefunden.</p>
  }

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: 'start' }}
      className={cn('w-full', className)}
      aria-label={label}
    >
      <CarouselContent>
        {items.map((node, index) => (
          <CarouselItem key={index} className={cn('basis-full', itemClassName)}>
            {node}
          </CarouselItem>
        ))}
      </CarouselContent>

      {count > 1 ? (
        <div className="mt-4 flex flex-row justify-center gap-2 py-2">
          {Array.from({ length: count }).map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Zu Slide ${index + 1}`}
              aria-current={current === index ? 'true' : undefined}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                'size-4 rounded-full border border-black transition-colors',
                current === index ? 'bg-black' : 'bg-transparent',
              )}
            />
          ))}
        </div>
      ) : null}
    </Carousel>
  )
}
