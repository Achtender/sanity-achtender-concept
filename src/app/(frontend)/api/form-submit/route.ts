import { groq } from 'next-sanity'
import { client } from '@/sanity/lib/client'
import { HONEYPOT_FIELD } from '@/ui/forms/config'

type Submission = {
	form?: string
	submissionData?: { field: string; value: string }[]
	[HONEYPOT_FIELD]?: string
}

/**
 * Placeholder endpoint for form submissions.
 *
 * TODO: Send emails / store submissions once a mail service is configured.
 * Until then submissions are validated and logged (without personal data)
 * but not stored and not emailed.
 */
export async function POST(request: Request): Promise<Response> {
	let body: Submission

	try {
		body = (await request.json()) as Submission
	} catch {
		return Response.json({ error: 'Ungültige Anfrage' }, { status: 400 })
	}

	// Silently accept bot submissions without processing them.
	if (body[HONEYPOT_FIELD]) {
		return Response.json({ ok: true }, { status: 202 })
	}

	if (!body.form || !Array.isArray(body.submissionData)) {
		return Response.json({ error: 'Formular oder Daten fehlen' }, { status: 400 })
	}

	const form = await client
		.fetch<{
			title?: string
			fields?: { name?: string; required?: boolean; kind?: string }[]
		} | null>(groq`*[_type == 'form' && _id == $id][0]{ title, fields[]{ name, required, kind } }`, {
			id: body.form,
		})
		.catch(() => null)

	if (!form) {
		return Response.json({ error: 'Formular nicht gefunden' }, { status: 404 })
	}

	const missing = (form.fields ?? [])
		.filter((field) => field.required && field.name && field.kind !== 'message')
		.map((field) => field.name as string)
		.filter((name) => {
			const value = body.submissionData?.find((entry) => entry.field === name)?.value
			return !value || value === 'Nein'
		})

	if (missing.length) {
		return Response.json(
			{ error: 'Pflichtfelder fehlen', fields: missing },
			{ status: 400 },
		)
	}

	console.info(
		`Form submission received for "${form.title}" (${body.submissionData.length} fields). ` +
			'Placeholder endpoint: not stored, no email sent.',
	)

	return Response.json({ ok: true, placeholder: true }, { status: 202 })
}
