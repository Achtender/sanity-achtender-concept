'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import type { Cta } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import SanityLink, { type SanityLinkType } from '@/ui/sanity-link'

type NavItem = {
	_type?: string
	_key?: string
	label?: string
	type?: 'internal' | 'external'
	internal?: { slug?: string; title?: string }
	external?: string
	params?: string
	link?: SanityLinkType
	links?: SanityLinkType[]
	items?: NavItem[]
}

const normalizePath = (value = '') =>
	value.split(/[?#]/)[0].replace(/\/+$/, '') || '/'

function linkHref(item?: NavItem) {
	if (!item) return undefined
	if (item._type === 'link') {
		const link = item as SanityLinkType
		return link.type === 'external'
			? link.external ?? undefined
			: link.internal?.slug
				? `/${link.internal.slug.replace(/^\/+/, '')}`
				: undefined
	}
	if (item._type === 'link.list') {
		const summary = item.link as SanityLinkType | undefined
		return summary?.type === 'external'
			? summary.external ?? undefined
			: summary?.internal?.slug
				? `/${summary.internal.slug.replace(/^\/+/, '')}`
				: undefined
	}
	return undefined
}

function isActive(item: NavItem | undefined, pathname: string) {
	const href = linkHref(item)
	if (!href || /^(mailto:|tel:|https?:)/.test(href)) return false
	const target = normalizePath(href)
	const current = normalizePath(pathname)
	return target === '/' ? current === '/' : current === target || current.startsWith(`${target}/`)
}

function NavLink({
	item,
	onClick,
	className,
	active,
}: {
	item: NavItem
	onClick?: () => void
	className?: string
	active?: boolean
}) {
	if (item._type === 'link') {
		return (
			<SanityLink
				link={item as SanityLinkType}
				className={className}
				onClick={onClick}
				data-active={active || undefined}
				aria-current={active ? 'page' : undefined}
			/>
		)
	}

	if (item._type === 'link.list') {
		const { link, links } = item
		return (
			<div className="grid gap-1">
				{link && (
					<SanityLink
						link={link as SanityLinkType}
						className={className}
						onClick={onClick}
					/>
				)}
				<ul className="ml-4 grid gap-1 border-l border-stroke pl-4">
					{links?.map((child, i) => (
						<li key={`${child._key}-${i}`}>
							<SanityLink
								link={child as SanityLinkType}
								className={className}
								onClick={onClick}
							/>
						</li>
					))}
				</ul>
			</div>
		)
	}

	return null
}

export default function HeaderNavigation({
	items = [],
	menu = [],
	ctas,
}: {
	items?: NavItem[] | null
	menu?: NavItem[] | null
	ctas?: (Cta & { _key?: string })[] | null
}) {
	const pathname = usePathname()
	const [open, setOpen] = useState(false)
	const [lastPathname, setLastPathname] = useState(pathname)

	if (pathname !== lastPathname) {
		setLastPathname(pathname)
		setOpen(false)
	}

	useEffect(() => {
		if (!open) return
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false)
		}
		document.addEventListener('keydown', onKey)
		const previous = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.removeEventListener('keydown', onKey)
			document.body.style.overflow = previous
		}
	}, [open])

	const close = () => setOpen(false)
	const primaryClassName =
		'flex h-8 items-center leading-tight hover:text-primary data-[active=true]:underline data-[active=true]:decoration-2 data-[active=true]:underline-offset-4'

	return (
		<nav aria-label="Hauptnavigation" className="flex items-center gap-6">
			<ul className="hidden items-center gap-6 lg:flex">
				{items?.map((item, i) => (
					<li key={`${item._key}-${i}`}>
						<NavLink
							item={item}
							className={primaryClassName}
							active={isActive(item, pathname)}
						/>
					</li>
				))}
			</ul>

			<button
				type="button"
				onClick={() => setOpen((value) => !value)}
				aria-expanded={open}
				aria-controls="site-menu"
				className="flex size-11 shrink-0 items-center justify-center rounded-full border border-current/15 transition-colors hover:bg-current/5"
			>
				<span aria-hidden className="relative block size-5">
					<span
						className={cn(
							'absolute inset-x-0 top-[7px] h-0.5 origin-center bg-current transition-transform duration-200',
							open && 'translate-y-[3px] rotate-45',
						)}
					/>
					<span
						className={cn(
							'absolute inset-x-0 top-[13px] h-0.5 origin-center bg-current transition-transform duration-200',
							open && '-translate-y-[3px] -rotate-45',
						)}
					/>
				</span>
				<span className="sr-only">{open ? 'Menü schließen' : 'Menü öffnen'}</span>
			</button>

			{open && (
				<div className="fixed inset-0 z-50">
					<button
						type="button"
						aria-label="Menü schließen"
						onClick={close}
						className="absolute inset-0 cursor-default bg-black/10"
					/>
					<div className="absolute inset-x-0 top-0 flex justify-end px-5 pt-1">
						<div
							id="site-menu"
							className="relative mt-2 max-h-[calc(100svh-1rem)] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl bg-background p-6 pt-4 shadow-lg"
						>
							<div className="flex justify-end">
								<button
									type="button"
									onClick={close}
									className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-current/5"
								>
									<span aria-hidden className="relative block size-5">
										<span className="absolute inset-x-0 top-1/2 h-0.5 rotate-45 bg-current" />
										<span className="absolute inset-x-0 top-1/2 h-0.5 -rotate-45 bg-current" />
									</span>
									<span className="sr-only">Menü schließen</span>
								</button>
							</div>

							<nav aria-label="Menü" className="grid gap-6 pb-2">
								{!!items?.length && (
									<ul className="grid gap-1 lg:hidden">
										{items.map((item, i) => {
											const active = isActive(item, pathname)
											return (
												<li key={`${item._key}-${i}`} data-active={active}>
													<NavLink
														item={item}
														className={primaryClassName}
														onClick={close}
														active={active}
													/>
												</li>
											)
										})}
									</ul>
								)}

								{!!menu?.length && (
									<ul className="grid gap-0">
										{menu.map((item, i) => {
											const active = isActive(item, pathname)
											return (
												<li key={`${item._key}-${i}`} data-active={active}>
													<NavLink
														item={item}
														className={primaryClassName}
														onClick={close}
														active={active}
													/>
												</li>
											)
										})}
									</ul>
								)}

								<CTAList ctas={ctas ?? undefined} className="max-sm:*:w-full" />
							</nav>
						</div>
					</div>
				</div>
			)}
		</nav>
	)
}
