import { escapeHTML, toHTML } from '@portabletext/to-html'
import { groq } from 'next-sanity'
import { postPath, withTrailingSlash } from '@/lib/paths'
import { urlFor } from '@/sanity/lib/image'
import {
	getDynamicFetchOptions,
	sanityFetch,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import { LINK_QUERY } from '@/sanity/lib/queries'
import type { BLOG_RSS_QUERY_RESULT } from '@/sanity/types'
import { resolveHref, type ResolvedLink } from '@/ui/cms-link'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? ''

export async function GET() {
	const { perspective } = await getDynamicFetchOptions({ allowDevPreview: false })
	const { site, blog, posts } = await getRssData({ perspective })
	const rssXML = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>
		<title><![CDATA[${site?.title ?? 'Achtender'} Aktuelles]]></title>
		<description>${escapeHTML(blog?.metadata?.description ?? '')}</description>
		<link>${BASE_URL}/aktuelles/</link>
		<language>de-DE</language>
		<lastBuildDate>${new Date().toISOString()}</lastBuildDate>
		${posts.map((post) => Item({ post })).join('')}</channel></rss>`

	return new Response(rssXML, { headers: { 'Content-Type': 'application/rss+xml' } })
}

type Post = BLOG_RSS_QUERY_RESULT['posts'][number]

function Item({ post }: { post: Post }) {
	const url = `${BASE_URL}${postPath(post.category?.slug?.current, post.metadata?.slug?.current)}`
	const image = post.heroImage?.asset ? post.heroImage : post.metadata?.image

	return `<item>
		<title><![CDATA[${escapeHTML(post.title ?? '')}]]></title>
		<description><![CDATA[${escapeHTML(post.excerpt ?? post.metadata?.description ?? '')}]]></description>
		<link>${url}</link>
		<guid isPermaLink="true">${url}</guid>
		${[
			post.publishDate && `<pubDate>${new Date(post.publishDate).toUTCString()}</pubDate>`,
			post.category?.title ? `<category>${escapeHTML(post.category.title)}</category>` : '',
			image?.asset &&
				`<enclosure url="${urlFor(image).format('jpg').url()}" length="0" type="image/jpeg" />`,
			post.content &&
				`<content:encoded><![CDATA[${toHTML(post.content as any, {
					components: {
						marks: {
							link: ({ children, value }: any) =>
								value?.href
									? `<a href="${escapeHTML(withTrailingSlash(value.href))}">${children}</a>`
									: children,
						},
						types: {
							image: ({ value: { alt = '', ...value } }: any) =>
								`<figure><img src="${urlFor(value).url()}" alt="${escapeHTML(alt)}" /></figure>`,
							'link-button': ({ value }: any) => {
								const link = value?.link as ResolvedLink | undefined
								const href = resolveHref(link)
								const label = link?.label || link?.internal?.title
								return href && label
									? `<p><a href="${escapeHTML(href)}">${escapeHTML(label)}</a></p>`
									: ''
							},
						},
					},
				})}]]></content:encoded>`,
		]
			.filter(Boolean)
			.join('')}
	</item>`
}

async function getRssData({ perspective }: Pick<DynamicFetchOptions, 'perspective'>) {
	'use cache'
	const { data } = await sanityFetch({
		query: BLOG_RSS_QUERY,
		params: { blogDir: 'aktuelles' },
		perspective,
		stega: false,
	})
	return data as BLOG_RSS_QUERY_RESULT
}

const BLOG_RSS_QUERY = groq`{
	'site': *[_type == 'site'][0]{ title },
	'blog': *[_type == 'page' && metadata.slug.current == $blogDir][0]{ metadata },
	'posts': *[_type == 'blog.post' && metadata.noIndex != true]|order(publishDate desc){
		title,
		excerpt,
		heroImage,
		content[]{
			...,
			_type == 'link-button' => { link{ ${LINK_QUERY} } }
		},
		publishDate,
		category->{ title, slug },
		metadata
	}
}`
