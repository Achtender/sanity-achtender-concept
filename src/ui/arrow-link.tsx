import Link from 'next/link'
import { cn } from '@/lib/utils'

export const ArrowIcon = ({
	size = 13,
	className,
}: {
	size?: number
	className?: string
}) => (
	<svg
		aria-hidden
		className={className}
		xmlns="http://www.w3.org/2000/svg"
		width={size}
		height={size}
		viewBox="0 0 13 13"
		fill="none"
	>
		<path
			d="M1.4 13L0 11.6L9.6 2H1V0H13V12H11V3.4L1.4 13Z"
			fill="currentColor"
		/>
	</svg>
)

type Props = {
	href: string
	ariaCurrent?: React.AriaAttributes['aria-current']
	children?: React.ReactNode
	className?: string
	newTab?: boolean | null
	disabled?: boolean
	prefetch?: boolean
	/** Renders a plain `<a>` instead of a Next.js link, e.g. for files such as PDFs. */
	nativeAnchor?: boolean
	onClick?: React.MouseEventHandler<HTMLAnchorElement>
}

/** The site-wide link style: bold text with a north-east arrow that turns on hover. */
export function ArrowLink({
	href,
	ariaCurrent,
	children,
	className,
	newTab,
	disabled,
	prefetch,
	nativeAnchor,
	onClick,
}: Props) {
	const anchorProps = {
		href,
		target: newTab ? '_blank' : undefined,
		rel: newTab ? 'noopener noreferrer' : undefined,
		'aria-current': ariaCurrent,
		'aria-disabled': disabled || undefined,
		className: cn(
			'group wp-link-button h-auto min-h-5 gap-2.5 text-left',
			'transition-colors duration-200 ease-in-out hover:text-primary focus-visible:text-primary',
			disabled && 'pointer-events-none opacity-30',
			className,
		),
		onClick,
	}

	const content = (
		<>
			<span className="transition-transform duration-200 ease-in-out group-hover:rotate-45 group-focus-visible:rotate-45">
				<ArrowIcon />
			</span>
			<span>{children}</span>
		</>
	)

	return nativeAnchor || /^(mailto:|tel:|https?:)/.test(href) ? (
		<a {...anchorProps}>{content}</a>
	) : (
		<Link {...anchorProps} prefetch={prefetch}>
			{content}
		</Link>
	)
}
