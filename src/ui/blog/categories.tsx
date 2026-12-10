import Link from 'next/link'
import { cn } from '@/lib/utils'
import { getBlogCategoryPath } from '@/lib/blog'
import type { BlogCategory } from '@/sanity/types'

export default function ({
	categories,
	className,
	linked,
}: {
	categories: BlogCategory[]
	linked?: boolean
} & React.ComponentProps<'ul'>) {
	if (!categories?.length) return null

	return (
		<ul className={cn('flex flex-wrap gap-x-[.5ch] p-0', className)}>
			{categories.map((category, key) => {
				const slug = category.slug?.current
				return (
					<li className="shrink-0" key={category._id ?? key}>
						{linked && slug ? (
							<Link href={getBlogCategoryPath(slug)} className="link">
								{category.title}
							</Link>
						) : (
							category.title
						)}

						{key < categories.length - 1 && <>, </>}
					</li>
				)
			})}
		</ul>
	)
}
