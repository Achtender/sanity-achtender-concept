import { urlFor } from '@/sanity/lib/image'
import { resolveBlogPostPath } from '@/lib/blog'
import type { BLOG_POST_QUERY_RESULT } from '@/sanity/types'

export default function BlogPostSchema({
	post,
}: {
	post: BLOG_POST_QUERY_RESULT
}) {
	if (!post?.metadata) return null

	const { image } = post.metadata
	const path = (post as any).slug ?? resolveBlogPostPath(post as any)
	const url = `${process.env.NEXT_PUBLIC_BASE_URL}${path}`

	const schema = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: post.title || post.metadata.title || '',
		description: post.metadata.description || '',
		datePublished: post.publishDate || undefined,
		url,
		image: image
			? urlFor(image).width(1200).url()
			: `${process.env.NEXT_PUBLIC_BASE_URL}/api/og?slug=${path.replace(/^\//, '')}`,
		keywords: post.category?.title || undefined,
		articleBody: post.contentPlainText ?? undefined,
		...(post.author && {
			author: {
				'@type': 'Person',
				name: post.author.name || 'No author',
				...(post.author.image && {
					image: urlFor(post.author.image).width(200).url(),
				}),
				...(post.author.enableSchema && {
					...(post.author.title && { jobTitle: post.author.title }),
					...(post.author.description && {
						description: post.author.description,
					}),
				}),
			},
		}),
	}

	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
		/>
	)
}
