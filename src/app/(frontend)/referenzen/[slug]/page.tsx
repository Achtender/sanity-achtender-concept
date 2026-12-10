import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { ROUTES } from '@/lib/env'
import { resolveOgImage } from '@/lib/og'
import ModulesResolver from '@/modules'
import {
	getDynamicFetchOptions,
	sanityFetch,
	sanityFetchMetadata,
	sanityFetchStaticParams,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {
	getSite,
	GLOBAL_MODULE_EXCLUDE_QUERY,
	MODULES_QUERY,
} from '@/sanity/lib/queries'

type Props = {
	params: Promise<{ slug: string }>
}

export default async function ({ params }: Props) {
	const [{ slug }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])

	return <CachedProject slug={slug} perspective={perspective} stega={stega} />
}

async function CachedProject({
	slug,
	perspective,
	stega,
}: { slug: string } & DynamicFetchOptions) {
	'use cache'
	const project = await getProject({ slug, perspective, stega })
	if (!project) notFound()

	const tags: { title?: string }[] = project.tags ?? []

	return (
		<article>
			<header className="section grid gap-8 py-10 md:py-14">
				<nav aria-label="Breadcrumb" className="text-sm">
					<ol className="flex items-center gap-2">
						<li>
							<a className="hover:underline" href="/">
								Home
							</a>
						</li>
						<li aria-hidden>/</li>
						<li>
							<a className="hover:underline" href={`/${ROUTES.projects}`}>
								Projekte
							</a>
						</li>
						<li aria-hidden>/</li>
						<li className="line-clamp-1 text-foreground/60">{project.title}</li>
					</ol>
				</nav>

				<h1 className="max-w-5xl text-[clamp(1.75rem,3.6vw,3rem)] leading-tight font-medium text-balance">
					<span className="sr-only">{project.title}: </span>
					{project.excerpt}
				</h1>

				{!!tags.length && (
					<ul className="flex flex-wrap gap-2">
						{tags.map((tag, i) => (
							<li
								key={i}
								className="technical rounded-full border border-stroke px-3 py-1 text-xs uppercase"
							>
								{tag.title}
							</li>
						))}
					</ul>
				)}
			</header>

			<ModulesResolver page={project as any} perspective={perspective} stega={stega} />
		</article>
	)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ slug }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	const [project, site] = await Promise.all([
		getProjectMetadata({ slug, perspective }),
		getSite({ perspective, stega: false }),
	])
	const meta = (project as any)?.metadata ?? {}

	return {
		title: meta.title || (project as any)?.title,
		description: meta.description || (project as any)?.excerpt,
		openGraph: {
			type: 'article',
			title: meta.title || (project as any)?.title,
			description: meta.description || (project as any)?.excerpt,
			url: `${process.env.NEXT_PUBLIC_BASE_URL}/${ROUTES.projects}/${slug}`,
			images: [
				resolveOgImage({
					image: meta.image || ((project as any)?.coverImage as any),
					siteOgImage: site?.ogimage,
					slug: `${ROUTES.projects}/${slug}`,
				}),
			],
		},
		robots: {
			index: meta.noIndex ? false : undefined,
		},
		alternates: {
			canonical: project ? `/${ROUTES.projects}/${slug}` : undefined,
		},
	}
}

export async function generateStaticParams() {
	const slugs = (await sanityFetchStaticParams({
		query: groq`*[_type == 'project' && defined(metadata.slug.current)]{
			'slug': metadata.slug.current
		}`,
	})) as { slug: string }[]

	return slugs.length ? slugs : [{ slug: '__placeholder__' }]
}

async function getProject({
	slug,
	perspective,
	stega,
}: { slug: string } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: PROJECT_QUERY,
		params: { slug, path: `${ROUTES.projects}/${slug}` },
		perspective,
		stega,
	})
	return data as any
}

async function getProjectMetadata({
	slug,
	perspective,
}: { slug: string } & Pick<DynamicFetchOptions, 'perspective'>) {
	return (await sanityFetchMetadata({
		query: PROJECT_METADATA_QUERY,
		params: { slug },
		perspective,
	})) as any
}

const PROJECT_QUERY = groq`
	*[_type == 'project' && metadata.slug.current == $slug][0]{
		...,
		tags[]->{ title, 'slug': slug.current },
		'modules': (
			*[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].before[]
			+ *[_type == 'global-module' && path != '*' && string::startsWith($path, path) && ${GLOBAL_MODULE_EXCLUDE_QUERY}].before[]
			+ modules[]
			+ *[_type == 'global-module' && path != '*' && string::startsWith($path, path) && ${GLOBAL_MODULE_EXCLUDE_QUERY}].after[]
			+ *[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].after[]
		)[]{ ${MODULES_QUERY} }
	}
`

const PROJECT_METADATA_QUERY = groq`
	*[_type == 'project' && metadata.slug.current == $slug][0]{
		title,
		excerpt,
		coverImage,
		metadata
	}
`
