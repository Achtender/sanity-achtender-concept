import Link from 'next/link'
import { formatDate } from '@/lib/format-date'
import { cn } from '@/lib/utils'
import { ArrowLink } from '@/ui/arrow-link'
import { imageSizes, Media } from '@/ui/media'

export type PostCardData = {
	_id: string
	title?: string | null
	href: string
	heroImage?: any
	publishDate?: string | null
	readingTime?: number | null
}

export const postMeta = (post: Pick<PostCardData, 'publishDate' | 'readingTime'>) =>
	[
		formatDate(post.publishDate),
		post.readingTime ? `${post.readingTime} Min. Lesezeit` : null,
	]
		.filter(Boolean)
		.join(' · ')

type Props = {
	post: PostCardData
	aspect?: 'video' | 'square' | string | null
	/** Large card with image and text side by side. */
	featured?: boolean
	headingLevel?: 'h2' | 'h3'
}

export function PostCard({
	post,
	aspect = 'video',
	featured = false,
	headingLevel = 'h3',
}: Props) {
	const Heading = headingLevel
	const meta = postMeta(post)

	return (
		<article
			className={cn(
				'flex h-full flex-col gap-3',
				featured && 'md:grid md:grid-cols-12 md:gap-x-6',
			)}
		>
			{post.heroImage?.asset ? (
				<Link
					href={post.href}
					aria-hidden
					tabIndex={-1}
					className={cn('block overflow-hidden', featured && 'md:col-span-6 lg:col-span-5')}
				>
					<Media
						image={post.heroImage}
						alt=""
						imgClassName={cn(
							'w-full bg-muted object-cover',
							aspect === 'square' ? 'aspect-square' : 'aspect-video',
						)}
						size={featured ? imageSizes.half : imageSizes.card}
					/>
				</Link>
			) : null}

			<div
				className={cn(
					'flex flex-1 flex-col gap-1',
					featured && 'md:col-span-6 lg:col-span-5',
				)}
			>
				<Heading className="text-xl leading-tight font-extrabold">
					<Link href={post.href} className="line-clamp-2 hover:text-primary">
						{post.title}
					</Link>
				</Heading>
				{meta ? <p className="text-base text-muted-foreground">{meta}</p> : null}
				<ArrowLink href={post.href}>
					Lesen <span className="sr-only">: {post.title}</span>
				</ArrowLink>
			</div>
		</article>
	)
}
