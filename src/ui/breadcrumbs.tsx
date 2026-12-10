import Link from 'next/link'
import { cn } from '@/lib/utils'

export type BreadcrumbItem = {
	label: string
	href?: string | null
}

/** "Home / Parent / Current" in small uppercase letters. */
export function Breadcrumbs({
	items,
	className,
}: {
	items?: BreadcrumbItem[] | null
	className?: string
}) {
	if (!items?.length) return null

	const parent = items.length > 1 ? items[items.length - 2] : null

	return (
		<nav
			aria-label="Brotkrumennavigation"
			className={cn('mt-8 text-sm md:mt-10 lg:mt-24', className)}
		>
			{/* Small screens: link to the parent page only */}
			{/* The wrapper carries `sm:hidden`, `.wp-hint` would override it with `display: flex`. */}
			{parent?.href ? (
				<div className="sm:hidden">
					<Link href={parent.href} className="wp-hint gap-2">
						<span aria-hidden>←</span>
						<span className="truncate">{parent.label}</span>
					</Link>
				</div>
			) : null}

			<ol
				className={cn(
					'flex-nowrap items-center gap-x-2 gap-y-1 overflow-hidden',
					parent?.href ? 'hidden sm:flex' : 'flex',
				)}
			>
				{items.map((item, index) => {
					const isCurrent = index === items.length - 1

					return (
						<li
							key={`${index}-${item.label}`}
							className="flex min-w-0 items-center gap-2"
						>
							{index > 0 ? (
								<span aria-hidden="true" className="wp-hint">
									/
								</span>
							) : null}
							{item.href && !isCurrent ? (
								<Link
									href={item.href}
									className="wp-hint truncate hover:text-primary"
								>
									{item.label}
								</Link>
							) : (
								<span
									aria-current={isCurrent ? 'page' : undefined}
									className="wp-hint truncate"
								>
									{item.label}
								</span>
							)}
						</li>
					)
				})}
			</ol>
		</nav>
	)
}
