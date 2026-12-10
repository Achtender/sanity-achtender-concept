import {
	PortableText,
	type PortableTextBlock,
	type PortableTextComponents,
} from 'next-sanity'
import Link from 'next/link'
import { withTrailingSlash } from '@/lib/paths'
import { cn } from '@/lib/utils'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Media } from '@/ui/media'

type Value = PortableTextBlock[] | any[] | null | undefined

const components: PortableTextComponents = {
	marks: {
		link: ({ value, children }) => {
			const raw: string | undefined = value?.href
			if (!raw) return <>{children}</>
			const href = withTrailingSlash(raw)
			const newTab = Boolean(value?.blank)
			if (href.startsWith('/') && !newTab) {
				return <Link href={href}>{children}</Link>
			}
			return (
				<a
					href={href}
					target={newTab ? '_blank' : undefined}
					rel={newTab ? 'noopener noreferrer' : undefined}
				>
					{children}
				</a>
			)
		},
	},
	types: {
		image: ({ value }) => (
			<figure className="my-8">
				<Media
					image={value}
					imgClassName="m-0 h-auto w-full"
					size="(min-width: 960px) 800px, 100vw"
				/>
				{value?.caption ? (
					<figcaption className="mt-2 text-sm text-muted-foreground">
						{value.caption}
					</figcaption>
				) : null}
			</figure>
		),
		'link-button': ({ value }) =>
			value?.link ? (
				<div className="not-prose my-8">
					{value.appearance === 'button' ? (
						<CMSLink
							link={value.link as ResolvedLink}
							appearance="plain"
							className="inline-flex min-h-11 w-max items-center rounded bg-primary px-5 text-base font-strong text-primary-foreground transition-colors hover:bg-primary/90"
						/>
					) : (
						<CMSLink link={value.link as ResolvedLink} />
					)}
				</div>
			) : null,
	},
}

/** True if a Portable Text value contains any text. */
export const hasRichText = (value: Value): boolean =>
	Boolean(
		value?.some((block: any) =>
			block?._type === 'block'
				? block.children?.some((child: any) => child?.text?.trim())
				: Boolean(block?._type),
		),
	)

export default function RichText({
	value,
	className,
	enableProse = true,
}: {
	value: Value
	/** Applies the typography styles (default true). */
	enableProse?: boolean
	className?: string
}) {
	if (!hasRichText(value)) return null

	return (
		<div
			className={cn(
				'rich-text',
				enableProse && 'prose max-w-none text-base prose-headings:font-bold',
				className,
			)}
		>
			<PortableText value={value as PortableTextBlock[]} components={components} />
		</div>
	)
}

export { RichText }

type Span = { _type?: string; text?: string; marks?: string[] }

/**
 * Renders a headline value: every block becomes one line, bold and italic
 * are kept. Used for the page title in the hero.
 */
export function HeadlineText({
	value,
	lineClassName,
}: {
	value: Value
	lineClassName?: string
}) {
	const blocks = (value ?? []).filter((block: any) => block?._type === 'block')

	const renderInline = (spans: Span[] = []) =>
		spans.flatMap((span, index) => {
			const parts = (span.text ?? '').split('\n')
			return parts.map((part, partIndex) => {
				let content: React.ReactNode = part
				if (span.marks?.includes('em'))
					content = <em className="font-medium italic">{content}</em>
				if (span.marks?.includes('strong')) content = <strong>{content}</strong>
				return (
					<span key={`${index}-${partIndex}`}>
						{partIndex > 0 ? <br /> : null}
						{content}
					</span>
				)
			})
		})

	return (
		<>
			{blocks.map((block: any, index: number) => (
				<span key={block._key ?? index}>
					{index > 0 ? <br /> : null}
					<span className={lineClassName}>{renderInline(block.children)}</span>
				</span>
			))}
		</>
	)
}

/** Plain text of a headline value, e.g. for meta titles. */
export const headlineToPlainText = (value: Value): string =>
	(value ?? [])
		.map((block: any) =>
			(block?.children ?? []).map((span: Span) => span.text ?? '').join(''),
		)
		.join(' ')
		.replace(/\s+/g, ' ')
		.trim()
