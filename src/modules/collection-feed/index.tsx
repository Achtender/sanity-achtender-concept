import { groq, stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import { sanityFetch, type DynamicFetchOptions } from '@/sanity/lib/live'
import {
	CUSTOMER_TILE_QUERY,
	POST_CARD_QUERY,
	PROJECT_CARD_QUERY,
	readingTime,
} from '@/sanity/lib/queries'
import type { CollectionFeed } from '@/sanity/types'
import { CustomerTile, type CustomerTileData } from '@/ui/cards/customer-tile'
import { PostCard, type PostCardData } from '@/ui/cards/post-card'
import { PostCarousel } from '@/ui/cards/post-carousel'
import { ProjectCard, type ProjectCardData } from '@/ui/cards/project-card'
import { getShuffleSeed, seededShuffle } from '@/lib/shuffle'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Section, SideLabel } from '@/ui/section'

type Props = Omit<CollectionFeed, '_type'> & ModuleBaseProps & DynamicFetchOptions

const refs = (items?: { _ref?: string }[] | null) =>
	(items ?? []).map((item) => item._ref).filter((id): id is string => Boolean(id))

export default async function CollectionFeedModule(props: Props) {
	const {
		headingStyle,
		heading,
		link,
		tone,
		_key,
		_type,
		attributes,
		perspective,
		stega,
	} = props
	const moduleProps = { _key, _type, attributes }

	const content = await renderFeed(props, { perspective, stega })
	if (!content) return null

	const style = stegaClean(headingStyle) ?? 'label'
	const resolvedLink = link as ResolvedLink | undefined
	const isGenericMoreLink = resolvedLink?.label?.trim().toLowerCase() === 'mehr'
	const moreLink = resolvedLink ? (
		<CMSLink link={resolvedLink}>
			{isGenericMoreLink && heading ? (
				<>
					<span aria-hidden>{resolvedLink.label}</span>
					<span className="sr-only">Alle ansehen: {heading}</span>
				</>
			) : (
				resolvedLink.label
			)}
		</CMSLink>
	) : null

	if (style === 'label') {
		return (
			<Section tone={tone} {...moduleProps}>
				<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
					<div className="col-span-2 flex flex-col gap-1 md:col-span-3 lg:col-span-2">
						{heading ? <SideLabel>{heading}</SideLabel> : null}
						{moreLink}
					</div>
					<div className="col-span-2 min-w-0 md:col-span-9 lg:col-span-10">{content}</div>
				</div>
			</Section>
		)
	}

	return (
		<Section tone={tone} {...moduleProps}>
			{style === 'heading' && (heading || moreLink) ? (
				<div className="wp-row">
					<div className="flex flex-col items-baseline justify-between gap-4 md:flex-row">
						{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
						{moreLink}
					</div>
				</div>
			) : null}
			<div className="wp-row">
				{content}
				{style === 'none' && moreLink ? <div>{moreLink}</div> : null}
			</div>
		</Section>
	)
}

async function renderFeed(
	props: Props,
	options: DynamicFetchOptions,
): Promise<React.ReactNode> {
	const source = stegaClean(props.source) ?? 'projects'
	const populateBy = stegaClean(props.populateBy) ?? 'latest'
	const isSelection = populateBy === 'selection'
	const limit = props.limit ?? null

	// A random selection needs all candidates; `limit` of them are picked after
	// a time-seeded shuffle on the server (see `getShuffleSeed`).
	const shuffle = Boolean(props.shuffle) && !isSelection && source !== 'posts'
	const queryLimit = shuffle ? null : limit
	const seed = shuffle ? await getShuffleSeed() : null
	const pick = <T,>(items: T[]) =>
		seed === null ? items : seededShuffle(items, seed).slice(0, limit ?? undefined)

	if (source === 'projects') {
		const projects = await getProjects({
			ids: isSelection ? refs(props.selectedProjects) : null,
			limit: queryLimit,
			...options,
		})
		if (!projects.length) return null

		return (
			<ul className="page-pattern-grid">
				{pick(projects).map((project) => (
					<ProjectCard key={project._id} project={project} />
				))}
			</ul>
		)
	}

	if (source === 'customers') {
		const customers = await getCustomers({
			ids: isSelection ? refs(props.selectedCustomers) : null,
			featured: populateBy === 'featured',
			limit: queryLimit,
			...options,
		})
		if (!customers.length) return null

		return (
			<ul className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
				{pick(customers).map((customer) => (
					<CustomerTile key={customer._id} customer={customer} />
				))}
			</ul>
		)
	}

	// posts
	const posts = await getPosts({
		ids: isSelection ? refs(props.selectedPosts) : null,
		categories: populateBy === 'latest' ? refs(props.categories) : null,
		limit,
		...options,
	})
	if (!posts.length) return null

	const headingStyle = stegaClean(props.headingStyle) ?? 'label'
	const headingLevel = headingStyle === 'none' ? 'h2' : 'h3'
	const layout = stegaClean(props.layout) ?? 'grid'
	const aspect = stegaClean(props.imageAspect)

	if (layout === 'carousel') {
		const wide = headingStyle !== 'label'
		return (
			<PostCarousel
				label={props.heading ?? undefined}
				itemClassName={cn('sm:basis-1/2', wide ? 'md:basis-1/3' : 'lg:basis-1/3')}
				items={posts.map((post) => (
					<PostCard
						key={post._id}
						post={post}
						aspect={aspect}
						headingLevel={headingLevel}
					/>
				))}
			/>
		)
	}

	const [first, ...rest] = posts
	const featured = layout === 'featured'

	return (
		<ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
			{(featured ? [first] : []).map((post) => (
				<li key={post._id} className="sm:col-span-2 lg:col-span-3">
					<PostCard post={post} aspect={aspect} featured headingLevel={headingLevel} />
				</li>
			))}
			{(featured ? rest : posts).map((post) => (
				<li key={post._id}>
					<PostCard post={post} aspect={aspect} headingLevel={headingLevel} />
				</li>
			))}
		</ul>
	)
}

/** Keeps the order of a manual selection. */
const inOrder = <T extends { _id: string }>(docs: T[], ids?: string[] | null) =>
	ids?.length
		? ids.map((id) => docs.find((doc) => doc._id === id)).filter((doc): doc is T => !!doc)
		: docs

/** Number of items to fetch: all of a selection, otherwise the limit. */
const maxItems = (ids?: string[] | null, limit?: number | null) =>
	ids?.length || !limit ? 1000 : Math.floor(limit)

/** Published projects in their manual order. */
export async function getProjects({
	ids,
	limit,
	perspective,
	stega,
}: { ids?: string[] | null; limit?: number | null } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: groq`*[_type == 'project' && (!defined($ids) || _id in $ids)]
			|order(coalesce(order, 999) asc, publishDate desc)[0...$limit]{
				${PROJECT_CARD_QUERY}
			}`,
		params: { ids: ids?.length ? ids : null, limit: maxItems(ids, limit) },
		perspective,
		stega,
	})
	return inOrder((data ?? []) as ProjectCardData[], ids)
}

/** Customers in their manual order. */
export async function getCustomers({
	ids,
	featured,
	limit,
	perspective,
	stega,
}: {
	ids?: string[] | null
	featured?: boolean
	limit?: number | null
} & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: groq`*[
			_type == 'customer'
			&& (!defined($ids) || _id in $ids)
			&& (!$featured || featured == true)
		]|order(coalesce(order, 999) asc, name asc)[0...$limit]{
			${CUSTOMER_TILE_QUERY}
		}`,
		params: { ids: ids?.length ? ids : null, featured: Boolean(featured), limit: maxItems(ids, limit) },
		perspective,
		stega,
	})
	return inOrder((data ?? []) as CustomerTileData[], ids)
}

/** Published posts, newest first. */
export async function getPosts({
	ids,
	categories,
	limit,
	perspective,
	stega,
}: {
	ids?: string[] | null
	categories?: string[] | null
	limit?: number | null
} & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: groq`*[
			_type == 'blog.post'
			&& defined(metadata.slug.current)
			&& (!defined($ids) || _id in $ids)
			&& (!defined($categories) || category._ref in $categories)
		]|order(publishDate desc)[0...$limit]{
			${POST_CARD_QUERY}
		}`,
		params: {
			ids: ids?.length ? ids : null,
			categories: categories?.length ? categories : null,
			limit: maxItems(ids, limit),
		},
		perspective,
		stega,
	})
	return inOrder(
		((data ?? []) as (PostCardData & { words?: number })[]).map((post) => ({
			...post,
			readingTime: readingTime(post.words),
		})),
		ids,
	)
}
