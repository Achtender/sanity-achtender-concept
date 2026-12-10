import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import { Module } from '@/modules'

export function toneClassName(tone?: string | null) {
	switch (stegaClean(tone)) {
		case 'cream':
			return 'page-bg-header'
		case 'mint':
			return 'page-bg-form-card'
		case 'dark':
			return 'bg-tone-dark text-primary-foreground'
		default:
			return ''
	}
}

type ModuleProps = {
	_key?: string
	_type?: string
	attributes?: any
}

/**
 * Full-width section with vertical spacing and an optional background tone.
 * Carries the module attributes (id, scoped CSS) for Visual Editing.
 */
export function Section({
	tone,
	as = 'section',
	className,
	children,
	...props
}: ModuleProps &
	Omit<React.HTMLAttributes<HTMLElement>, 'id'> & {
		tone?: string | null
		as?: 'section' | 'div'
	}) {
	const clean = stegaClean(tone)
	const hasTone = clean && clean !== 'none'
	return (
		<Module
			as={as}
			className={cn(
				'wp-section',
				hasTone && 'my-10 py-16 md:py-20',
				toneClassName(clean),
				className,
			)}
			{...props}
		>
			{children}
		</Module>
	)
}

/**
 * Small label used as section title in the left column: uppercase ("PROJEKTE"), or in
 * normal case for the sections of a project ("Details").
 */
export function SideLabel({
	children,
	as: Tag = 'h2',
	uppercase = true,
	className,
}: {
	children: React.ReactNode
	as?: 'h2' | 'h3' | 'p' | 'span'
	uppercase?: boolean
	className?: string
}) {
	return (
		<Tag
			className={cn(
				'wp-hint h-auto min-h-5',
				!uppercase && 'normal-case',
				className,
			)}
		>
			{children}
		</Tag>
	)
}

/** Tags of a project in the left column, separated by "·". */
export function ProjectTags({ tags }: { tags?: string[] }) {
	if (!tags?.length) return null
	return (
		<ul className="flex list-none flex-row flex-wrap gap-1 p-0 text-base">
			{tags.map((tag, index) => (
				<li key={tag}>
					{tag}
					{index < tags.length - 1 ? <span aria-hidden> ·</span> : null}
				</li>
			))}
		</ul>
	)
}

/** Small bordered badge, e.g. "Auf Anfrage". */
export function Badge({ children }: { children: React.ReactNode }) {
	return (
		<span className="w-fit border border-current px-3 py-1 text-sm font-strong uppercase">
			{children}
		</span>
	)
}
