import type { Metadata } from 'next'
import Link from 'next/link'
import { groq } from 'next-sanity'
import { sanityFetch } from '@/sanity/lib/live'
import Img from '@/ui/img'

export const metadata: Metadata = {
	title: 'Aktuelles',
	alternates: { canonical: '/aktuelles' },
}

const BRIDGE_CATEGORIES_QUERY = groq`*[
	_type == 'blog.category'
	&& defined(slug.current)
	&& slug.current != 'aktuelles'
]|order(title asc){
	title,
	'slug': slug.current,
	'count': count(*[_type == 'blog.post' && references(^._id)]),
	'image': *[
		_type == 'blog.post'
		&& references(^._id)
		&& defined(metadata.image.asset)
	]|order(publishDate desc)[0]{
		title,
		'image': metadata.image{
			...,
			asset->{_id, metadata{dimensions}}
		}
	}
}`

type CategoryImage = {
	asset?: { _ref?: string }
	alt?: string
	crop?: unknown
	hotspot?: unknown
}

type CategoryCard = {
	title: string
	slug: string
	count: number
	image?: { title?: string; image?: CategoryImage }
}

export default async function AktuellesBridgePage() {
	'use cache'
	const { data } = await sanityFetch({
		query: BRIDGE_CATEGORIES_QUERY,
		perspective: 'published',
		stega: false,
	})
	const categories = (data as CategoryCard[]) ?? []

	return (
		<section className="section space-y-10 py-16 md:py-24">
			<header className="prose max-w-2xl">
				<h1>Aktuelles</h1>
				<p>Wählen Sie einen Bereich:</p>
			</header>

			<ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{categories.map((cat) => (
					<li key={cat.slug}>
						<Link
							className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stroke bg-foreground/[.02] transition-colors hover:bg-foreground/5"
							href={`/aktuelles/${cat.slug}`}
						>
							<div className="relative aspect-video overflow-hidden bg-foreground/5">
								{cat.image?.image?.asset ? (
									<Img
										className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
										image={cat.image.image}
										width={600}
										alt={cat.image.title ?? cat.title}
									/>
								) : (
									<span
										aria-hidden
										className="absolute inset-0 grid place-items-center text-4xl font-bold text-foreground/10"
									>
										Achtender
									</span>
								)}
							</div>

							<div className="flex items-end justify-between gap-4 p-6">
								<div>
									<h2 className="text-xl font-medium">{cat.title}</h2>
									<p className="mt-1 text-sm text-foreground/60">
										{cat.count === 1 ? '1 Beitrag' : `${cat.count} Beiträge`}
									</p>
								</div>
								<span
									aria-hidden
									className="text-lg transition-transform duration-300 group-hover:translate-x-1"
								>
									→
								</span>
							</div>
						</Link>
					</li>
				))}
			</ul>
		</section>
	)
}
