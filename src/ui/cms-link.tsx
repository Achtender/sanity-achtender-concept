import { stegaClean } from 'next-sanity'
import Link from 'next/link'
import { withTrailingSlash } from '@/lib/paths'
import { ArrowLink } from '@/ui/arrow-link'

/** A `link` object as resolved by `LINK_QUERY`. */
export type ResolvedLink = {
	_key?: string
	_type?: string
	label?: string | null
	type?: 'internal' | 'external' | 'file' | string | null
	internal?: { _type?: string; title?: string | null; slug?: string | null } | null
	external?: string | null
	params?: string | null
	newTab?: boolean | null
	file?: {
		url?: string | null
		mimeType?: string | null
		size?: number | null
	} | null
}

/** The URL of a link, or `null` if it points nowhere. */
export function resolveHref(link?: ResolvedLink | null): string | null {
	if (!link) return null
	const type = stegaClean(link.type)

	if (type === 'internal' && link.internal?.slug) {
		const params = stegaClean(link.params) ?? ''
		return withTrailingSlash(stegaClean(link.internal.slug)) + params
	}
	if (type === 'external' && link.external) {
		return withTrailingSlash(stegaClean(link.external))
	}
	if (type === 'file' && link.file?.url) return link.file.url
	return null
}

export const linkLabel = (link?: ResolvedLink | null) =>
	link?.label || link?.internal?.title || undefined

type CMSLinkProps = {
	link?: ResolvedLink | null
	appearance?: 'arrow' | 'plain'
	ariaCurrent?: React.AriaAttributes['aria-current']
	children?: React.ReactNode
	className?: string
	onClick?: React.MouseEventHandler<HTMLAnchorElement>
}

/** Renders a `link` object; the arrow style is the default, as on achtender.com. */
export function CMSLink({
	link,
	appearance = 'arrow',
	ariaCurrent,
	children,
	className,
	onClick,
}: CMSLinkProps) {
	const href = resolveHref(link)
	if (!href || !link) return null

	const content = children ?? linkLabel(link)
	const newTab = Boolean(link.newTab)
	const isFile = stegaClean(link.type) === 'file'

	if (appearance === 'arrow') {
		return (
			<ArrowLink
				href={href}
				newTab={newTab}
				className={className}
				ariaCurrent={ariaCurrent}
				nativeAnchor={isFile}
				onClick={onClick}
			>
				{content}
			</ArrowLink>
		)
	}

	if (isFile || /^(mailto:|tel:|https?:)/.test(href)) {
		return (
			<a
				href={href}
				className={className}
				target={newTab ? '_blank' : undefined}
				rel={newTab ? 'noopener noreferrer' : undefined}
				onClick={onClick}
			>
				{content}
			</a>
		)
	}

	return (
		<Link
			href={href}
			className={className}
			target={newTab ? '_blank' : undefined}
			rel={newTab ? 'noopener noreferrer' : undefined}
			aria-current={ariaCurrent}
			onClick={onClick}
		>
			{content}
		</Link>
	)
}

/** Renders a list of links, e.g. the links below a text. */
export function CMSLinkList({
	links,
	className,
	linkClassName,
}: {
	links?: (ResolvedLink | null)[] | null
	className?: string
	linkClassName?: string
}) {
	if (!links?.length) return null

	return (
		<div className={className ?? 'flex flex-row flex-wrap items-center gap-x-9 gap-y-3'}>
			{links.map((link, index) =>
				link ? (
					<CMSLink
						key={link._key ?? index}
						link={link}
						className={linkClassName}
					/>
				) : null,
			)}
		</div>
	)
}
