import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function Pagination({
	current,
	total,
	basePath,
	className,
}: {
	current: number
	total: number
	basePath: string
	className?: string
}) {
	if (total <= 1) return null
	const pages = Array.from({ length: total }, (_, i) => i + 1)
	const hrefFor = (page: number) => (page <= 1 ? basePath : `${basePath}/page/${page}`)

	return (
		<nav aria-label="Seitennavigation" className={cn('flex flex-wrap items-center gap-3', className)}>
			{current > 1 ? (
				<Link href={hrefFor(current - 1)} rel="prev" className="hover:underline">
					Zurück
				</Link>
			) : (
				<span className="opacity-40">Zurück</span>
			)}
			<ol className="flex flex-wrap items-center gap-2">
				{pages.map((page) => (
					<li key={page}>
						<Link
							href={hrefFor(page)}
							aria-current={page === current ? 'page' : undefined}
							className={cn('px-2 py-1', page === current ? 'font-semibold underline' : 'hover:underline')}
						>
							{page}
						</Link>
					</li>
				))}
			</ol>
			{current < total ? (
				<Link href={hrefFor(current + 1)} rel="next" className="hover:underline">
					Weiter
				</Link>
			) : (
				<span className="opacity-40">Weiter</span>
			)}
		</nav>
	)
}
