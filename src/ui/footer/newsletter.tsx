'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Newsletter({ privacyHref = '/datenschutz' }: { privacyHref?: string }) {
	const [done, setDone] = useState(false)

	if (done) {
		return (
			<p className="max-w-md text-sm">
				Vielen Dank! Bitte bestätigen Sie Ihre Anmeldung über den Link in der
				E-Mail, die wir Ihnen gerade geschickt haben.
			</p>
		)
	}

	return (
		<form
			className="grid max-w-md gap-4"
			onSubmit={(event) => {
				event.preventDefault()
				setDone(true)
			}}
		>
			<label className="grid gap-2 text-lg font-medium" htmlFor="newsletter-email">
				Newsletteranmeldung
				<input
					id="newsletter-email"
					name="email"
					type="email"
					autoComplete="email"
					placeholder="E-Mail-Adresse"
					required
					className="input w-full text-base font-normal"
				/>
			</label>

			<label className="flex items-start gap-3 text-sm leading-snug">
				<input
					type="checkbox"
					required
					className="mt-[.2em] size-4 shrink-0 accent-primary"
				/>
				<span>
					Ja, ich möchte den E-Mail-Newsletter erhalten. Die Abmeldung ist
					jederzeit über den Abmeldelink am Ende jedes Newsletters möglich.
					Weitere Informationen finden Sie in unserer{' '}
					<Link href={privacyHref} className="underline">
						Datenschutzerklärung
					</Link>
					.
				</span>
			</label>

			<button type="submit" className="action w-max">
				Anmelden
			</button>
		</form>
	)
}
