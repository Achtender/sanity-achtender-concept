import type { Form } from '@/sanity/types'

export default function ({ form }: { form: Form }) {
	return (
		<form className="gap-ch grid" action={form.endpoint} method="POST">
			<label>
				<span>Name</span>
				<input
					className="input w-full"
					name="name"
					type="text"
					autoComplete="name"
					placeholder="Vor- und Nachname"
				/>
			</label>

			<label>
				<span>
					E-Mail{' '}
					<small aria-hidden="true" className="text-foreground/50 ml-[.5ch]">
						Pflichtfeld
					</small>
				</span>
				<input
					className="input w-full"
					name="email"
					type="email"
					autoComplete="email"
					placeholder="name@beispiel.de"
					required
					aria-required="true"
				/>
			</label>

			<label>
				<span>Nachricht</span>
				<textarea
					className="input w-full"
					name="message"
					placeholder="Ihre Nachricht …"
					rows={5}
				/>
			</label>

			<div>
				<button className="action max-sm:w-full" type="submit">
					Nachricht senden
				</button>
			</div>
		</form>
	)
}
