import Image, { StaticImageData } from 'next/image'
import { cn } from '@/lib/utils'

import BackdropGradient from '../../../public/brand/backdrop-gradient.webp'
import BackdropFormTexture from '../../../public/brand/backdrop-form-texture.webp'

type PageBackgroundVariant = 'header' | 'form-card' | 'call-to-action'

type PageBackgroundProps = {
  variant: PageBackgroundVariant
  className?: string
}

const VARIANTS: Record<
  PageBackgroundVariant,
  {
    image: StaticImageData
    style?: Record<string, string>
    fill?: boolean
  }
> = {
  header: {
    image: BackdropGradient,
    fill: true,
    style: {
      objectFit: 'contain',
      objectPosition: '68% 0%',
    },
  },
  'call-to-action': {
    image: BackdropGradient,
    style: {
      objectFit: 'contain',
      position: `absolute`,
      top: '-100px',
      right: '0%',
      height: '600px',
      width: '600px',
    },
  },
  'form-card': {
    image: BackdropFormTexture,
    fill: true,
    style: {
      objectFit: 'cover',
      objectPosition: 'right center',
    },
  },
}

export function PageBackground({ variant, className }: PageBackgroundProps) {
  const config = VARIANTS[variant]
  const isCritical = variant === 'header' || variant === 'form-card'

  const sizes = config.fill ? '100vw' : '(max-width: 768px) 100vw, 600px'

  return (
    <div
      aria-hidden={true}
      inert={true}
      className={cn(
        'pointer-events-none absolute inset-0 flex flex-col items-center overflow-hidden',
        className,
      )}
    >
      {config.fill ? (
        <Image
          src={config.image} // important: pass the imported image object, not `.src`
          alt=""
          fill
          preload={isCritical}
          fetchPriority={isCritical ? 'high' : 'auto'}
          quality={50}
          sizes={sizes}
          style={config.style}
        />
      ) : (
        <div className="wp-row h-full">
          <div className="relative h-full">
            <Image
              src={config.image} // important: pass the imported image object, not `.src`
              alt=""
              preload={isCritical}
              fetchPriority={isCritical ? 'high' : 'auto'}
              quality={50}
              sizes={sizes}
              style={config.style}
            />
          </div>
        </div>
      )}
      <div
        className="absolute inset-0 mix-blend-overlay"
        style={{
          backgroundImage: 'var(--paper-grain)',
          backgroundRepeat: 'repeat',
          backgroundSize: 'var(--paper-grain-size)',
        }}
      />
    </div>
  )
}
