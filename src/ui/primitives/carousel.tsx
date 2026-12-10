'use client'

import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

type CarouselApi = UseEmblaCarouselType[1]

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: CarouselApi
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

const useCarousel = () => {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error('useCarousel must be used within a <Carousel />')
  return context
}

type CarouselProps = React.ComponentProps<'div'> & {
  opts?: Parameters<typeof useEmblaCarousel>[0]
  setApi?: (api: CarouselApi) => void
}

const Carousel = ({ opts, setApi, className, children, ...props }: CarouselProps) => {
  const [carouselRef, api] = useEmblaCarousel(opts)

  React.useEffect(() => {
    if (api && setApi) setApi(api)
  }, [api, setApi])

  return (
    <CarouselContext.Provider value={{ carouselRef, api }}>
      <div
        role="region"
        aria-roledescription="carousel"
        className={cn('relative', className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

const CarouselContent = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const { carouselRef } = useCarousel()

  return (
    <div ref={carouselRef} className="overflow-hidden">
      <div className={cn('-ml-6 flex', className)} {...props} />
    </div>
  )
}

const CarouselItem = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div
    role="group"
    aria-roledescription="slide"
    className={cn('min-w-0 shrink-0 grow-0 basis-full pl-6', className)}
    {...props}
  />
)

export { Carousel, CarouselContent, CarouselItem, type CarouselApi }
