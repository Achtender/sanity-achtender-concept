'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { CMSLink, resolveHref, type ResolvedLink } from '@/ui/cms-link'

type Props = {
	mainNav?: ResolvedLink[] | null
	menuNav?: ResolvedLink[] | null
	cta?: ResolvedLink | null
}

const roundButton =
	'inline-flex size-11 items-center justify-center rounded-full border border-transparent bg-white/0 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'

const navLinkClass = (active: boolean) =>
	cn(
		'flex h-8 items-center hover:text-primary',
		active && 'underline decoration-2 underline-offset-4',
	)

/** Path without the trailing slash, so `/referenzen/` and `/referenzen` match. */
const normalizePath = (value: string) => value.replace(/\/+$/, '') || '/'

/** A link is current when it points at the current page or one of its children. */
const isCurrentHref = (href: string | null, pathname: string) => {
	if (!href || href.startsWith('http') || href.startsWith('#')) return false

	const target = normalizePath(href.split('#')[0].split('?')[0])
	const current = normalizePath(pathname)

	return target === '/'
		? current === '/'
		: current === target || current.startsWith(`${target}/`)
}

function MenuIcon({ open }: { open: boolean }) {
	return (
		<span aria-hidden="true" className="relative block h-6 w-6">
			<span
				className={cn(
					'absolute top-3 right-0 left-0 h-0.5 origin-center bg-current transition-all duration-200 ease-in-out',
					open ? 'translate-y-0 rotate-45' : '-translate-y-1 rotate-0',
				)}
			/>
			<span
				className={cn(
					'absolute top-3 right-0 left-0 h-0.5 origin-center bg-current transition-all duration-200 ease-in-out',
					open ? 'translate-y-0 -rotate-45' : 'translate-y-0.5 rotate-0',
				)}
			/>
		</span>
	)
}

export function SiteNavigation({ mainNav, menuNav, cta }: Props) {
	const [open, setOpen] = useState(false)
	const pathname = usePathname()
	const [lastPathname, setLastPathname] = useState(pathname)

	// Close the menu after navigating (e.g. browser back while it is open).
	if (pathname !== lastPathname) {
		setLastPathname(pathname)
		setOpen(false)
	}

	const close = () => setOpen(false)

	// Pin the close button exactly on top of the trigger. The scroll lock applied
	// while the dialog is open hides the scrollbar and compensates body spacing,
	// which browsers handle differently — so measure instead of relying on CSS.
	const triggerRef = useRef<HTMLButtonElement>(null)
	const closeRef = useRef<HTMLButtonElement>(null)
	const [offset, setOffset] = useState({ x: 0, y: 0 })

	useLayoutEffect(() => {
		if (!open) {
			setOffset({ x: 0, y: 0 })
			return
		}

		let frame = 0
		const align = () => {
			const trigger = triggerRef.current?.getBoundingClientRect()
			const closeBtn = closeRef.current?.getBoundingClientRect()
			if (!trigger || !closeBtn) return
			setOffset((prev) => {
				const x = prev.x + (trigger.left - closeBtn.left)
				const y = prev.y + (trigger.top - closeBtn.top)
				return Math.abs(x - prev.x) < 0.5 && Math.abs(y - prev.y) < 0.5
					? prev
					: { x, y }
			})
		}
		const schedule = () => {
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(align)
		}

		align()
		schedule() // re-measure once the scroll lock styles have been applied
		window.addEventListener('resize', schedule)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('resize', schedule)
		}
	}, [open])

	const renderItems = (items: ResolvedLink[], className: string) => (
		<ul className={className}>
			{items.map((link, index) => {
				const active = isCurrentHref(resolveHref(link), pathname)
				return (
					<li key={link._key ?? index} className="wp-nav-item">
						<CMSLink
							link={link}
							appearance="plain"
							ariaCurrent={active ? 'page' : undefined}
							className={navLinkClass(active)}
							onClick={close}
						/>
					</li>
				)
			})}
		</ul>
	)

	return (
		<nav
			aria-label="Hauptnavigation"
			className="flex flex-row items-center gap-6"
		>
			{mainNav?.length ? (
				<ul className="hidden flex-row gap-6 lg:flex">
					{mainNav.map((link, index) => {
						const active = isCurrentHref(resolveHref(link), pathname)
						return (
							<li key={link._key ?? index} className="wp-link-button">
								<CMSLink
									link={link}
									appearance="plain"
									ariaCurrent={active ? 'page' : undefined}
									className={navLinkClass(active)}
								/>
							</li>
						)
					})}
				</ul>
			) : null}

			<Dialog.Root open={open} onOpenChange={setOpen}>
				<Dialog.Trigger ref={triggerRef} className={roundButton}>
					<MenuIcon open={open} />
					<span className="sr-only">Menü öffnen</span>
				</Dialog.Trigger>

				<Dialog.Portal>
					<Dialog.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40 bg-black/10" />
					<Dialog.Content
						aria-describedby={undefined}
						className="pointer-events-none! fixed inset-x-0 top-0 z-50 flex flex-col items-center outline-none"
					>
						<div className="wp-row items-end pt-[3px]">
							<div
								className="pointer-events-auto -mr-2 w-60 max-w-[calc(100vw-20px)] min-w-max rounded-xl bg-white pt-2 pr-2 shadow-sm"
								style={{ translate: `${offset.x}px ${offset.y}px` }}
							>
								<div className="flex flex-row items-center justify-between gap-4 pt-2 pr-2 pl-8">
									<Dialog.Title>
										<span className="font-heading sr-only">Menü</span>
									</Dialog.Title>
									<Dialog.Close ref={closeRef} className={roundButton}>
										<MenuIcon open={open} />
										<span className="sr-only">Menü schließen</span>
									</Dialog.Close>
								</div>

								<nav
									aria-label="Menü"
									className="animate-nav-fade-in-up flex w-full flex-col gap-6 pr-4 pb-6 pl-8"
								>
									{mainNav?.length
										? renderItems(mainNav, 'flex flex-col gap-1 lg:hidden')
										: null}
									{menuNav?.length
										? renderItems(menuNav, 'flex flex-col gap-0')
										: null}
									{cta ? <CMSLink link={cta} onClick={close} /> : null}
								</nav>
							</div>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>
		</nav>
	)
}
