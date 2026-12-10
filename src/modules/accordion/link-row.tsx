import { stegaClean } from 'next-sanity'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ArrowIcon } from '@/ui/arrow-link'
import { resolveHref, type ResolvedLink } from '@/ui/cms-link'

export type AccordionLinkItem = {
	title?: string | null
	meta?: string | null
	description?: string | null
	link?: ResolvedLink | null
}

const fileTypeLabel = (mimeType?: string | null) => {
	if (!mimeType) return null
	if (mimeType === 'application/pdf') return 'PDF'
	if (mimeType.startsWith('image/')) return 'Bild'
	if (mimeType.startsWith('video/')) return 'Video'
	return mimeType.split('/').pop()?.toUpperCase() ?? null
}

const fileSizeLabel = (bytes?: number | null) => {
	if (!bytes) return null
	const format = (value: number) =>
		new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(value)
	return bytes >= 1024 * 1024
		? `${format(bytes / (1024 * 1024))} MB`
		: `${format(Math.max(1, bytes / 1024))} KB`
}

/** Manual meta text, or file type and size for linked files ("PDF · 1,2 MB"). */
const metaOf = (item: AccordionLinkItem) => {
	if (item.meta) return item.meta
	const file = stegaClean(item.link?.type) === 'file' ? item.link?.file : null
	if (!file) return null
	return [fileTypeLabel(file.mimeType), fileSizeLabel(file.size)]
		.filter(Boolean)
		.join(' · ')
}

/**
 * A link entry in an accordion list: same height and borders as the entries that open,
 * with an arrow instead of the plus. The whole row is clickable.
 */
export function AccordionLinkRow({ item, id }: { item: AccordionLinkItem; id: string }) {
	const href = resolveHref(item.link)
	if (!href) return null

	const meta = metaOf(item)
	const isFile = stegaClean(item.link?.type) === 'file'
	const newTab = Boolean(item.link?.newTab)
	const descriptionId = `${id}-description`
	const hasDescription = Boolean(item.description || meta)

	const linkProps = {
		className:
			'after:absolute after:inset-0 after:content-[""] focus-visible:outline-none group-hover:text-primary',
		target: newTab ? '_blank' : undefined,
		rel: newTab ? 'noopener noreferrer' : undefined,
		'aria-describedby': hasDescription ? descriptionId : undefined,
	}

	return (
		<div
			className={cn(
				'group relative flex min-h-21 items-center justify-between gap-4 py-6',
				'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-foreground',
			)}
		>
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<h3 className="page-h3">
					{isFile || /^(mailto:|tel:|https?:)/.test(href) ? (
						<a href={href} {...linkProps}>
							{item.title}
						</a>
					) : (
						<Link href={href} {...linkProps}>
							{item.title}
						</Link>
					)}
				</h3>
				{hasDescription ? (
					<div id={descriptionId} className="flex flex-col gap-1">
						{item.description ? (
							<p className="text-base whitespace-pre-line">{item.description}</p>
						) : null}
						{meta ? (
							<p className="font-body text-base text-muted-foreground">{meta}</p>
						) : null}
					</div>
				) : null}
			</div>

			<span
				aria-hidden
				className="flex size-4 shrink-0 items-center justify-center transition-transform duration-200 ease-in-out group-hover:rotate-45 group-has-[a:focus-visible]:rotate-45 motion-reduce:transition-none"
			>
				<ArrowIcon size={14} />
			</span>
		</div>
	)
}
