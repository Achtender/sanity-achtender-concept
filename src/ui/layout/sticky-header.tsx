'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Header that rests at the top of the page, becomes sticky after scrolling
 * three header heights, hides while scrolling down and reappears when scrolling up.
 */
export function StickyHeader({ children }: { children: React.ReactNode }) {
	const sentinelRef = useRef<HTMLDivElement | null>(null)
	const headerRef = useRef<HTMLElement | null>(null)
	const [stuck, setStuck] = useState(false)
	const [visible, setVisible] = useState(true)
	const [reading, setReadingState] = useState(false)
	const [mode, setMode] = useState<'resting' | 'sticky'>('resting')
	const lastScrollYRef = useRef(0)
	const headerHeightRef = useRef(0)

	const setReading = useCallback((value: boolean) => {
		// Delay so the header doesn't flash when it becomes sticky: the hide
		// transition plays instead of the header starting hidden.
		setTimeout(() => setReadingState(value), 200)
	}, [])

	useEffect(() => {
		const sentinel = sentinelRef.current
		if (!sentinel) return

		const observer = new IntersectionObserver(
			([entry]) => {
				setStuck(!entry.isIntersecting)
				if (entry.isIntersecting) setVisible(true)
			},
			{ threshold: [1] },
		)

		observer.observe(sentinel)
		return () => observer.disconnect()
	}, [])

	useEffect(() => {
		if (headerRef.current) {
			headerHeightRef.current = headerRef.current.offsetHeight || 0
		}

		const initialY = window.scrollY || 0
		lastScrollYRef.current = initialY

		if (initialY < 1) {
			setReading(false)
			setTimeout(() => setMode('resting'), 0)
		} else if (
			headerHeightRef.current > 0 &&
			initialY >= headerHeightRef.current * 3 &&
			!reading
		) {
			setReading(true)
			setTimeout(() => setMode('sticky'), 0)
			setTimeout(() => setVisible(false), 0)
		}

		const handleScroll = () => {
			const currentY = window.scrollY || 0
			const delta = currentY - lastScrollYRef.current

			if (
				headerHeightRef.current > 0 &&
				!reading &&
				currentY >= headerHeightRef.current * 3
			) {
				// Entering reading mode while scrolling down: sticky but hidden.
				setReading(true)
				setMode('sticky')
				setVisible(false)
			}

			if (currentY < 1) {
				if (!visible) setVisible(true)
				if (reading) setReading(false)
				if (mode !== 'resting') setMode('resting')
				lastScrollYRef.current = 0
				return
			}

			if (Math.abs(delta) < 8) return

			if (delta > 0) {
				if (stuck) setVisible(false)
			} else {
				setVisible(true)
			}

			lastScrollYRef.current = currentY
		}

		// Never leave keyboard focus inside an off-screen header: reveal it as soon
		// as focus enters, e.g. when tabbing back to the navigation.
		const header = headerRef.current
		const handleFocusIn = () => setVisible(true)
		header?.addEventListener('focusin', handleFocusIn)

		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => {
			header?.removeEventListener('focusin', handleFocusIn)
			window.removeEventListener('scroll', handleScroll)
		}
	}, [stuck, visible, reading, mode, setReading])

	return (
		<>
			<div ref={sentinelRef} aria-hidden="true" className="-mb-px h-px w-full" />
			<header
				ref={headerRef}
				className="wp-header"
				data-stuck={reading && stuck ? 'true' : 'false'}
				data-mode={mode}
				data-visible={visible ? 'true' : 'false'}
				data-reading={reading ? 'true' : 'false'}
			>
				{children}
			</header>
		</>
	)
}
