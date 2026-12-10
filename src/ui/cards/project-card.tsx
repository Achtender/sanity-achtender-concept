import Link from 'next/link'
import { cn } from '@/lib/utils'
import { imageSizes, Media } from '@/ui/media'

export type ProjectCardData = {
	_id: string
	title?: string | null
	href: string
	coverImage?: any
	tags?: (string | null)[] | null
}

/** Tags separated by "·", in the text colour (as on achtender.com). */
export function TagList({
	tags,
	className,
}: {
	tags: string[]
	className?: string
}) {
	if (!tags.length) return null
	return (
		<ul className={cn('inline list-none p-0', className)}>
			{tags.map((tag, index) => (
				<li key={tag} className="inline">
					{tag}
					{index < tags.length - 1 ? <span aria-hidden> · </span> : null}
				</li>
			))}
		</ul>
	)
}

/** Project teaser: image, then the title followed by the tags on the same line. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
	const tags = (project.tags ?? []).filter((tag): tag is string => Boolean(tag))

	return (
		<li className="flex h-full flex-col gap-6">
			<Link
				href={project.href}
				className="block overflow-hidden bg-muted"
				aria-hidden
				tabIndex={-1}
			>
				<Media
					image={project.coverImage}
					alt=""
					imgClassName="aspect-video w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
					size={imageSizes.half}
				/>
			</Link>

			<div className="text-base">
				<Link
					href={project.href}
					className="mr-2 font-strong hover:text-muted-foreground"
				>
					{project.title}
				</Link>
				<TagList tags={tags} />
			</div>
		</li>
	)
}
