import { getImageDimensions } from '@sanity/asset-utils'
import { stegaClean } from 'next-sanity'
import { getImageProps } from 'next/image'
import { sanityImageLoader, urlFor } from '@/sanity/lib/image'
import { cn } from '@/lib/utils'

export type SanityImageValue = {
	asset?: { _ref?: string; _id?: string; metadata?: { lqip?: string } } | null
	hotspot?: { x?: number; y?: number } | null
	crop?: unknown
	alt?: string | null
} | null

/** Common `sizes` presets matching the layout grid. */
export const imageSizes = {
	full: '(min-width: 1280px) 1280px, (min-width: 960px) 960px, 100vw',
	wide: '(min-width: 1280px) 1070px, (min-width: 960px) 800px, 100vw',
	half: '(min-width: 1280px) 640px, (min-width: 960px) 480px, 100vw',
	third:
		'(min-width: 1280px) 420px, (min-width: 960px) 320px, (min-width: 592px) 50vw, 100vw',
	card: '(min-width: 1280px) 25vw, (min-width: 960px) 33vw, (min-width: 592px) 50vw, 100vw',
}

type Props = {
	image?: SanityImageValue | any
	alt?: string
	/** Class of the wrapper `<div>`. */
	className?: string
	imgClassName?: string
	pictureClassName?: string
	size?: string
	fill?: boolean
	priority?: boolean
	loading?: 'lazy' | 'eager'
	quality?: number
}

/** Renders a Sanity image like Payload's `Media` component (wrapper > picture > img). */
export function Media({
	image,
	alt,
	className,
	imgClassName,
	pictureClassName,
	size,
	fill,
	priority,
	loading,
	quality = 75,
}: Props) {
	if (!image?.asset) return null

	let width: number | undefined
	let height: number | undefined
	try {
		const dimensions = getImageDimensions(image)
		width = dimensions.width
		height = dimensions.height
	} catch {
		width = 1200
		height = 800
	}

	const src = urlFor(image).auto('format').url()
	const hotspot = image.hotspot
	const objectPosition =
		typeof hotspot?.x === 'number' && typeof hotspot?.y === 'number'
			? `${hotspot.x * 100}% ${hotspot.y * 100}%`
			: undefined
	const lqip = image.asset?.metadata?.lqip

	// `getImageProps` runs on the server, so the (function) loader never reaches the client.
	const { props } = getImageProps({
		alt: stegaClean(alt ?? image.alt ?? ''),
		className: cn(imgClassName),
		fill,
		width: fill ? undefined : width,
		height: fill ? undefined : height,
		src,
		loader: sanityImageLoader,
		priority,
		quality,
		loading: loading || (priority ? undefined : 'lazy'),
		sizes: size ?? '100vw',
		placeholder: lqip ? 'blur' : undefined,
		blurDataURL: lqip,
		style: objectPosition ? { objectPosition } : undefined,
	})

	return (
		<div className={className}>
			<picture className={cn(pictureClassName)}>
				{/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
				<img {...props} />
			</picture>
		</div>
	)
}
