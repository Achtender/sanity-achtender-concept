import type { Metadata } from 'next'
import { groq, stegaClean } from 'next-sanity'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Suspense, ViewTransition } from 'react'
import { dev } from '@/lib/env'
import { resolveOgImage } from '@/lib/og'
import { pagePath, PROJECTS_BASE, projectPath } from '@/lib/paths'
import ModulesResolver from '@/modules'
import {
	getDynamicFetchOptions,
	sanityFetch,
	sanityFetchMetadata,
	sanityFetchStaticParams,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import { getSite, MODULES_QUERY } from '@/sanity/lib/queries'
import { HintStartProject } from '@/ui/brand/hint-start-project'
import { Breadcrumbs } from '@/ui/breadcrumbs'
import { resolveHref } from '@/ui/cms-link'
import { FooterCta } from '@/ui/layout/footer-cta'
import Loading from '@/ui/loading'
import { ProjectTags } from '@/ui/section'

type Props = {
	params: Promise<{ slug: string }>
}

export default async function ({ params }: Props) {
	const { isEnabled: isDraftMode } = await draftMode()
	const showDrafts = isDraftMode || dev

	if (showDrafts) {
		return (
			<ViewTransition update="auto" default="none">
				<Suspense fallback={<Loading className="wp-section" />}>
					<DynamicProject params={params} />
				</Suspense>
			</ViewTransition>
		)
	}

	const { slug } = await params
	return <CachedProject slug={slug} perspective="published" stega={false} />
}

async function DynamicProject({ params }: Pick<Props, 'params'>) {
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
	const [project, site] = await Promise.all([
		getProject({ slug, perspective, stega }),
		getSite({ perspective, stega }),
	])
	if (!project) notFound()

	const badgeHref = resolveHref(site?.projectBadgeLink as any) ?? '/projekt-starten/'
	const tags = ((project.tags ?? []) as (string | null)[]).filter(
		(tag): tag is string => Boolean(tag),
	)
	const breadcrumbs = [
		{ label: 'Home', href: '/' },
		{ label: project.overviewTitle ?? 'Projekte', href: pagePath(PROJECTS_BASE) },
		{ label: project.title ?? '', href: projectPath(slug) },
	]

	// As on achtender.com, the tags are shown beside the first image of the project.
	const first = project.modules?.[0]
	const tagsBesideImage =
		first?._type === 'gallery' &&
		stegaClean(first.layout) === 'single' &&
		!first.label

	return (
		<>
			<article>
				<div className="wp-section">
					<div className="wp-row">
						<Breadcrumbs items={breadcrumbs} />
					</div>
					<div className="wp-row">
						<div className="relative grid grid-cols-2 gap-6 md:grid-cols-12">
							<div className="col-span-2 md:col-span-10 lg:col-span-9 xl:col-span-10">
								{/* The introduction is the visible headline, the title is announced to screen readers. */}
								<h1>
									<span className="sr-only">{project.title}: </span>
									<span className="page-lead block whitespace-pre-line">
										{project.excerpt}
									</span>
								</h1>
							</div>
							<HintStartProject href={badgeHref} className="hidden lg:block" />
						</div>
					</div>
					{tags.length && !tagsBesideImage ? (
						<div className="wp-row">
							<ProjectTags tags={tags} />
						</div>
					) : null}
				</div>

				<ModulesResolver
					modules={project.modules}
					breadcrumbs={breadcrumbs}
					projectTags={tagsBesideImage ? tags : undefined}
					perspective={perspective}
					stega={stega}
				/>
			</article>
			<FooterCta perspective={perspective} stega={stega} />
		</>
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
	const meta = project?.metadata ?? {}
	const title = meta.title || project?.title
	const description = meta.description || project?.excerpt

	return {
		title,
		description,
		openGraph: {
			type: 'article',
			title,
			description,
			url: projectPath(slug),
			images: [
				resolveOgImage({
					image: meta.image || project?.coverImage,
					siteOgImage: site?.ogimage,
					slug: `${PROJECTS_BASE}/${slug}`,
				}),
			],
		},
		robots: {
			index: meta.noIndex ? false : undefined,
		},
		alternates: {
			canonical: project ? projectPath(slug) : undefined,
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
		params: { slug, overview: PROJECTS_BASE },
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
		_id,
		title,
		excerpt,
		'tags': tags[]->title,
		'overviewTitle': *[_type == 'page' && metadata.slug.current == $overview][0].title,
		'modules': modules[]{ ${MODULES_QUERY} }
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
