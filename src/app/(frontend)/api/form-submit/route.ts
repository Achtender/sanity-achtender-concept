import 'server-only'
import { groq } from 'next-sanity'
import { client } from '@/sanity/lib/client'
import { HONEYPOT_FIELD } from '@/ui/forms/config'

type Submission = {
	form?: string
	submissionData?: { field: string; value: string }[]
	[HONEYPOT_FIELD]?: string
}

type FormDefinition = {
	_id: string
	title?: string
	fields?: { name?: string; label?: string; required?: boolean; kind?: string }[]
}

const MAX_VALUE_LENGTH = 5000

/**
 * Validates form submissions and stores them as `form.submission` documents
 * (Studio: "Formular-Eingänge").
 *
 * Needs `SANITY_API_WRITE_TOKEN` (a token with "Editor" permissions). Without it
 * the endpoint answers 503, so visitors see the form's error message instead of
 * a false confirmation.
 *
 * TODO: email notification (e.g. a Sanity webhook on `form.submission`, or a
 * mail service called from here).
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

	if (typeof body.form !== 'string' || !Array.isArray(body.submissionData)) {
		return Response.json({ error: 'Formular oder Daten fehlen' }, { status: 400 })
	}

	const token = process.env.SANITY_API_WRITE_TOKEN
	if (!token) {
		console.error('Form submission rejected: SANITY_API_WRITE_TOKEN is not set.')
		return Response.json({ error: 'Formular ist derzeit nicht verfügbar' }, { status: 503 })
	}

	const writeClient = client.withConfig({ token, useCdn: false, stega: false })

	// Published forms only (no CDN, so new forms work immediately).
	const form = await writeClient
		.fetch<FormDefinition | null>(
			groq`*[_type == 'form' && _id == $id][0]{ _id, title, fields[]{ name, label, required, kind } }`,
			{ id: body.form },
			{ perspective: 'published' },
		)
		.catch(() => null)

	if (!form) {
		return Response.json({ error: 'Formular nicht gefunden' }, { status: 404 })
	}

	// Only keep values of fields that exist in the form definition.
	const inputFields = (form.fields ?? []).filter(
		(field): field is typeof field & { name: string } =>
			Boolean(field.name) && field.kind !== 'message',
	)
	const valueOf = (name: string) =>
		body.submissionData?.find((entry) => entry?.field === name)?.value

	const missing = inputFields
		.filter((field) => field.required)
		.map((field) => field.name)
		.filter((name) => {
			const value = valueOf(name)
			return !value || value === 'Nein'
		})

	if (missing.length) {
		return Response.json({ error: 'Pflichtfelder fehlen', fields: missing }, { status: 400 })
	}

	const referer = request.headers.get('referer')
	let page: string | undefined
	try {
		page = referer ? new URL(referer).pathname : undefined
	} catch {
		page = undefined
	}

	try {
		await writeClient.create({
			_type: 'form.submission',
			form: { _type: 'reference', _ref: form._id, _weak: true },
			formTitle: form.title,
			submittedAt: new Date().toISOString(),
			page,
			data: inputFields.map((field) => ({
				_key: field.name,
				_type: 'entry',
				field: field.name,
				label: field.label,
				value: String(valueOf(field.name) ?? '').slice(0, MAX_VALUE_LENGTH),
			})),
		})
	} catch (error) {
		console.error('Form submission could not be stored:', error)
		return Response.json({ error: 'Speichern fehlgeschlagen' }, { status: 500 })
	}

	return Response.json({ ok: true }, { status: 201 })
}
