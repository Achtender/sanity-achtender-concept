import { groq, PortableText } from 'next-sanity'
import { ROUTES } from '@/lib/env'
import { cn } from '@/lib/utils'
import { Module } from '@/modules'
import { sanityFetch, type DynamicFetchOptions } from '@/sanity/lib/live'
import { BLOG_POST_PREVIEW_QUERY } from '@/sanity/lib/queries'
import type { CollectionFeed } from '@/sanity/types'
import PostPreview from '@/ui/blog/post-preview'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'
import Link from 'next/link'

type Props = CollectionFeed & DynamicFetchOptions & { _key?: string }

export default async function ({
	eyebrow,
	intro,
	source = 'project',
	limit = 6,
	layout = 'grid',
	ctas,
	perspective,
	stega,
	_key,
	...props
}: Props) {
	const items = await getItems({ source, limit, perspective, stega })

	return (
		<Module className="section space-y-8" {...props}>
			{(eyebrow || intro?.length) && (
				<header className="prose">
					<Eyebrow value={eyebrow} />
					<PortableText value={intro ?? []} />
				</header>
			)}

			{source === 'blog.post' ? (
				<ul
					className={cn(
						layout === 'carousel'
							? 'carousel carousel-scroll-buttons carousel-scroll-marker max-md:full-bleed gap-lh items-stretch pb-2 max-md:px-4 md:mask-r-from-[calc(100%-2rem)] md:pr-4'
							: 'grid gap-8 md:grid-cols-2 lg:grid-cols-3',
					)}
					data-anchor-name={_key ? `--collection-feed-${_key}` : undefined}
				>
					{items?.map((post: any) => (
						<PostPreview
							className={layout === 'carousel' ? 'md:snap-start' : undefined}
							post={post}
							key={post._id}
						/>
					))}
				</ul>
			) : source === 'project' ? (
				<ul
					className={cn(
						layout === 'carousel'
							? 'carousel carousel-scroll-buttons max-md:full-bleed gap-8 pb-2 max-md:px-4 md:pr-4'
							: 'grid gap-8 md:grid-cols-2 lg:grid-cols-3',
					)}
				>
					{items?.map((project: any) => (
						<li key={project._id}>
							<Link
								href={project.href}
								className="group grid gap-3 no-underline"
							>
								<Img
									className="aspect-video w-full object-cover transition-transform group-hover:scale-[1.01]"
									image={project.coverImage}
									width={600}
									alt={project.coverImage?.alt ?? project.title ?? ''}
								/>
								<div>
									<p className="h4">{project.title}</p>
									{project.customer?.name && (
										<p className="text-sm opacity-70">{project.customer.name}</p>
									)}
									{project.excerpt && (
										<p className="mt-2 text-sm opacity-80 line-clamp-3">
											{project.excerpt}
										</p>
									)}
								</div>
							</Link>
						</li>
					))}
				</ul>
			) : (
				<ul
					className={cn(
						layout === 'carousel'
							? 'carousel carousel-scroll-buttons max-md:full-bleed items-center gap-8 pb-2 max-md:px-4'
							: 'flex flex-wrap items-center justify-center gap-x-10 gap-y-6',
					)}
				>
					{items?.map((customer: any) => {
						const content = (
							<Img
								className="h-12 w-[160px] object-contain"
								image={customer.logo}
								width={200}
								alt={customer.logo?.alt ?? customer.name ?? ''}
							/>
						)
						return (
							<li key={customer._id}>
								{customer.url ? (
									<a
										href={customer.url}
										target="_blank"
										rel="noopener noreferrer"
										title={customer.name}
									>
										{content}
									</a>
								) : (
									<span title={customer.name}>{content}</span>
								)}
							</li>
						)
					})}
				</ul>
			)}

			<CTAList ctas={ctas} />
		</Module>
	)
}

async function getItems({
	source,
	limit,
	perspective,
	stega,
}: {
	source: string
	limit: number
} & DynamicFetchOptions) {
	'use cache'

	if (source === 'project') {
		const { data } = await sanityFetch({
			query: PROJECT_FEED_QUERY,
			params: { limit, projectDir: `/${ROUTES.projects}/` },
			perspective,
			stega,
		})
		return data as any[]
	}

	if (source === 'customer') {
		const { data } = await sanityFetch({
			query: CUSTOMER_FEED_QUERY,
			params: { limit },
			perspective,
			stega,
		})
		return data as any[]
	}

	const { data } = await sanityFetch({
		query: BLOG_FEED_QUERY,
		params: { limit },
		perspective,
		stega,
	})
	return data as any[]
}

const BLOG_FEED_QUERY = groq`
	*[_type == 'blog.post']|order(publishDate desc)[0...$limit]{
		${BLOG_POST_PREVIEW_QUERY}
	}
`

const PROJECT_FEED_QUERY = groq`
	*[_type == 'project']|order(publishDate desc, _createdAt desc)[0...$limit]{
		_id,
		title,
		excerpt,
		'href': $projectDir + metadata.slug.current,
		coverImage{
			...,
			asset->
		},
		customer->{ name }
	}
`

const CUSTOMER_FEED_QUERY = groq`
	*[_type == 'customer']|order(featured desc, name asc)[0...$limit]{
		_id,
		name,
		url,
		logo{
			...,
			asset->
		}
	}
`
