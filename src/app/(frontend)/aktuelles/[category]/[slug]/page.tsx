import type { Metadata } from 'next'
import { groq, stegaClean } from 'next-sanity'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Suspense, ViewTransition } from 'react'
import { BASE_URL, dev } from '@/lib/env'
import { resolveOgImage } from '@/lib/og'
import { AKTUELLES_BASE, categoryPath, pagePath, postPath } from '@/lib/paths'
import ModulesResolver from '@/modules'
import { urlFor } from '@/sanity/lib/image'
import {
	getDynamicFetchOptions,
	sanityFetch,
	sanityFetchMetadata,
	sanityFetchStaticParams,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {
	getSite,
	LINK_QUERY,
	MODULES_QUERY,
	POST_CARD_QUERY,
	readingTime,
} from '@/sanity/lib/queries'
import { Breadcrumbs } from '@/ui/breadcrumbs'
import { PostCard, postMeta, type PostCardData } from '@/ui/cards/post-card'
import { PostCarousel } from '@/ui/cards/post-carousel'
import { FooterCta } from '@/ui/layout/footer-cta'
import Loading from '@/ui/loading'
import { imageSizes, Media } from '@/ui/media'
import RichText from '@/ui/rich-text'

type Props = {
	params: Promise<{ category: string; slug: string }>
}

export default async function ({ params }: Props) {
	const { isEnabled: isDraftMode } = await draftMode()
	const showDrafts = isDraftMode || dev

	if (showDrafts) {
		return (
			<ViewTransition update="auto" default="none">
				<Suspense fallback={<Loading className="wp-section" />}>
					<DynamicPost params={params} />
				</Suspense>
			</ViewTransition>
		)
	}

	const { category, slug } = await params
	return (
		<CachedPost category={category} slug={slug} perspective="published" stega={false} />
	)
}

async function DynamicPost({ params }: Pick<Props, 'params'>) {
	const [{ category, slug }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])

	return (
		<CachedPost category={category} slug={slug} perspective={perspective} stega={stega} />
	)
}

async function CachedPost({
	category,
	slug,
	perspective,
	stega,
}: { category: string; slug: string } & DynamicFetchOptions) {
	'use cache'
	const post = await getPost({ category, slug, perspective, stega })
	if (!post) notFound()

	const meta = postMeta({ publishDate: post.publishDate, readingTime: readingTime(post.words) })
	const categoryTitle = post.category?.title as string | undefined
	const breadcrumbs = [
		{ label: 'Home', href: '/' },
		{ label: post.aktuellesTitle ?? 'Aktuelles', href: pagePath(AKTUELLES_BASE) },
		...(categoryTitle ? [{ label: categoryTitle, href: categoryPath(category) }] : []),
		{ label: post.title ?? '', href: postPath(category, slug) },
	]

	const morePosts: PostCardData[] = (post.related ?? [])
		.map((item: PostCardData & { words?: number }) => ({
			...item,
			readingTime: readingTime(item.words),
		}))
		.slice(0, 3)

	const image = post.heroImage?.asset ? post.heroImage : post.metadata?.image
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: stegaClean(post.title),
		datePublished: post.publishDate ?? post._createdAt,
		dateModified: post._updatedAt,
		mainEntityOfPage: `${BASE_URL ?? ''}${postPath(category, slug)}`,
		image: image?.asset ? urlFor(image).width(1200).url() : undefined,
		publisher: { '@type': 'Organization', name: 'Achtender GmbH' },
	}

	return (
		<>
			<article>
				<div className="wp-section">
					<div className="wp-row">
						<Breadcrumbs items={breadcrumbs} />
					</div>
					<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
						<div className="col-span-2 flex flex-col gap-4 md:col-span-10 lg:col-span-9">
							<h1 className="page-h1-dense">{post.title}</h1>
							{meta ? <p className="text-base text-muted-foreground">{meta}</p> : null}
						</div>
					</div>
				</div>

				{post.headerImage?.asset ? (
					<div className="wp-section">
						<div className="wp-row">
							<Media
								image={post.headerImage}
								className="relative aspect-video w-full overflow-hidden bg-muted"
								imgClassName="object-cover"
								size={imageSizes.full}
								fill
								loading="eager"
							/>
						</div>
					</div>
				) : null}

				<div className="wp-section">
					<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
						<div className="col-span-2 md:col-span-10 lg:col-span-8">
							<RichText
								value={post.content}
								className="prose-lg prose-headings:mt-10 prose-h2:text-3xl prose-h3:text-2xl"
							/>
						</div>
					</div>
				</div>

				{post.modules?.length ? (
					<>
						<div className="wp-section">
							<div className="wp-row">
								<hr className="border-border" />
							</div>
						</div>
						<ModulesResolver
							modules={post.modules}
							breadcrumbs={breadcrumbs}
							perspective={perspective}
							stega={stega}
						/>
					</>
				) : null}

				{morePosts.length ? (
					<section className="wp-section" aria-labelledby="more-posts">
						<div className="wp-row">
							<h2 id="more-posts" className="page-h2-balance">
								{categoryTitle ? `Mehr aus ${categoryTitle}` : 'Weitere Beiträge'}
							</h2>
						</div>
						<div className="wp-row">
							<PostCarousel
								label="Weitere Beiträge"
								itemClassName="sm:basis-1/2 md:basis-1/3"
								items={morePosts.map((item) => (
									<PostCard key={item._id} post={item} />
								))}
							/>
						</div>
					</section>
				) : null}

				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
					}}
				/>
			</article>
			<FooterCta perspective={perspective} stega={stega} />
		</>
	)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category, slug }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	const [post, site] = await Promise.all([
		getPostMetadata({ category, slug, perspective }),
		getSite({ perspective, stega: false }),
	])
	const title = post?.metadata?.title || post?.title
	const description = post?.metadata?.description || post?.excerpt
	const path = postPath(category, slug)

	return {
		title,
		description,
		openGraph: {
			type: 'article',
			title,
			description,
			url: path,
			images: [
				resolveOgImage({
					image: post?.metadata?.image?.asset ? post.metadata.image : post?.heroImage,
					siteOgImage: site?.ogimage,
					slug: `${AKTUELLES_BASE}/${category}/${slug}`,
				}),
			],
			publishedTime: post?.publishDate || undefined,
		},
		robots: {
			index: post?.metadata?.noIndex ? false : undefined,
		},
		alternates: {
			canonical: post ? path : undefined,
			types: {
				'application/rss+xml': `/${AKTUELLES_BASE}/rss.xml`,
				...(post?.hasMarkdown && {
					'text/markdown': `/${AKTUELLES_BASE}/${category}/${slug}.md`,
				}),
			},
		},
	}
}

export async function generateStaticParams() {
	const posts = (await sanityFetchStaticParams({
		query: groq`*[_type == 'blog.post' && defined(metadata.slug.current) && defined(category->slug.current)]{
			'slug': metadata.slug.current,
			'category': category->slug.current
		}`,
	})) as { slug: string; category: string }[]

	return posts.length ? posts : [{ category: '__placeholder__', slug: '__placeholder__' }]
}

async function getPost({
	category,
	slug,
	perspective,
	stega,
}: { category: string; slug: string } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: POST_QUERY,
		params: { slug, category, aktuelles: AKTUELLES_BASE },
		perspective,
		stega,
	})
	return data as any
}

async function getPostMetadata({
	category,
	slug,
	perspective,
}: { category: string; slug: string } & Pick<DynamicFetchOptions, 'perspective'>) {
	return (await sanityFetchMetadata({
		query: POST_METADATA_QUERY,
		params: { slug, category },
		perspective,
	})) as any
}

const POST_QUERY = groq`*[
	_type == 'blog.post'
	&& metadata.slug.current == $slug
	&& category->slug.current == $category
][0]{
	_id,
	_createdAt,
	_updatedAt,
	title,
	publishDate,
	heroImage,
	headerImage,
	metadata,
	content[]{
		...,
		_type == 'link-button' => { link{ ${LINK_QUERY} } }
	},
	'words': length(string::split(pt::text(content), ' ')),
	category->{ _id, title, slug },
	'aktuellesTitle': *[_type == 'page' && metadata.slug.current == $aktuelles][0].title,
	'related': *[
		_type == 'blog.post'
		&& category._ref == ^.category._ref
		&& _id != ^._id
	]|order(publishDate desc)[0...3]{ ${POST_CARD_QUERY} },
	'modules': *[_type == 'global-module' && path == $aktuelles + '/'].after[]{ ${MODULES_QUERY} }
}`

const POST_METADATA_QUERY = groq`*[
	_type == 'blog.post'
	&& metadata.slug.current == $slug
	&& category->slug.current == $category
][0]{
	title,
	excerpt,
	heroImage,
	metadata,
	publishDate,
	'hasMarkdown': defined(markdown.code)
}`
