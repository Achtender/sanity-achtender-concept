import 'server-only'
import { groq } from 'next-sanity'
import { after } from 'next/server'
import { isWebhookConfigured, sendFormWebhook } from '@/lib/form-webhooks'
import { client } from '@/sanity/lib/client'
import { HONEYPOT_FIELD } from '@/ui/forms/config'

type Submission = {
	form?: unknown
	submissionData?: unknown
	[HONEYPOT_FIELD]?: unknown
}

type FormField = {
	name?: string
	label?: string
	required?: boolean
	kind?: string
	options?: { label?: string; value?: string }[]
}

type FormDefinition = {
	_id: string
	title?: string
	sendToNewsletter?: boolean
	fields?: FormField[]
}

/** Generous for a contact form, small enough to reject junk early. */
const MAX_BODY_BYTES = 64 * 1024
const MAX_VALUE_LENGTH = 5000
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Prefix of the submission IDs. The dataset is public, but documents whose ID
 * contains a dot are only readable with a token (like drafts), so the personal
 * data in submissions is not exposed through the public API.
 */
const SUBMISSION_ID_PREFIX = 'form-submission.'

const fail = (error: string, status: number, extra?: object) =>
	Response.json({ error, ...extra }, { status })

/**
 * Validates form submissions, then:
 *
 * - Newsletter forms (`sendToNewsletter`): forwards email and choices to the
 *   double opt-in tool (`FORM_WEBHOOK_NEWSLETTER_URL`). Not stored; failures are
 *   logged only and the visitor always sees the confirmation.
 * - All other forms: stores a private `form.submission` document (Studio:
 *   "Formular-Eingänge"), then optionally calls `FORM_WEBHOOK_NOTIFY_URL`.
 *   Needs `SANITY_API_WRITE_TOKEN` ("Editor" permissions); without it the
 *   endpoint answers 503, so visitors see the error instead of a false confirmation.
 *
 * Webhooks run via `after()`, i.e. after the response, best effort without retries.
 */
export async function POST(request: Request): Promise<Response> {
	// Only accept submissions sent from this site (browsers always send `Origin` with fetch POSTs).
	const origin = request.headers.get('origin')
	if (origin && URL.parse(origin)?.host !== new URL(request.url).host) {
		return fail('Ungültige Herkunft', 403)
	}

	const raw = await request.text()
	if (raw.length > MAX_BODY_BYTES) return fail('Anfrage zu groß', 413)

	let body: Submission
	try {
		body = JSON.parse(raw) as Submission
	} catch {
		return fail('Ungültige Anfrage', 400)
	}

	// Silently accept bot submissions without processing them.
	if (body[HONEYPOT_FIELD]) {
		return Response.json({ ok: true }, { status: 202 })
	}

	if (typeof body.form !== 'string' || !Array.isArray(body.submissionData)) {
		return fail('Formular oder Daten fehlen', 400)
	}

	// Published forms only (public dataset, no token needed; no CDN, so new forms work immediately).
	const form = await client
		.withConfig({ useCdn: false, stega: false })
		.fetch<FormDefinition | null>(
			groq`*[_type == 'form' && _id == $id][0]{
				_id,
				title,
				sendToNewsletter,
				fields[]{ name, label, required, kind, options[]{ label, value } }
			}`,
			{ id: body.form },
			{ perspective: 'published' },
		)
		.catch(() => null)

	if (!form) return fail('Formular nicht gefunden', 404)

	// Only values of fields that exist in the form definition are used. Multiple
	// choices (checkbox groups) arrive as a list of option labels.
	const submitted = new Map<string, string[]>()
	for (const entry of body.submissionData as { field?: unknown; value?: unknown }[]) {
		if (typeof entry?.field !== 'string') continue
		const values = (Array.isArray(entry.value) ? entry.value : [entry.value])
			.filter((item): item is string => typeof item === 'string')
			.map((item) => item.trim().slice(0, MAX_VALUE_LENGTH))
			.filter(Boolean)
		submitted.set(entry.field, values)
	}

	const inputFields = (form.fields ?? []).filter(
		(field): field is FormField & { name: string } =>
			Boolean(field.name) && field.kind !== 'message',
	)

	const missing: string[] = []
	const invalid: string[] = []

	for (const field of inputFields) {
		const values = submitted.get(field.name) ?? []
		const isEmpty = !values.length || (field.kind === 'checkbox' && values[0] === 'Nein')

		if (isEmpty) {
			if (field.required) missing.push(field.name)
			continue
		}

		// Options are matched by value or label (the renderer sends labels for checkbox groups).
		const allowed = (field.options ?? []).flatMap((option) =>
			[option.value, option.label].filter((item): item is string => Boolean(item)),
		)
		const [value] = values
		const isValid =
			field.kind === 'checkboxGroup'
				? !allowed.length || values.every((item) => allowed.includes(item))
				: values.length === 1 &&
					(field.kind === 'email'
						? EMAIL.test(value)
						: field.kind === 'number'
							? Number.isFinite(Number(value.replace(',', '.')))
							: field.kind === 'checkbox'
								? value === 'Ja' || value === 'Nein'
								: field.kind === 'select'
									? !allowed.length || allowed.includes(value)
									: true)

		if (!isValid) invalid.push(field.name)
	}

	if (missing.length) return fail('Pflichtfelder fehlen', 400, { fields: missing })
	if (invalid.length) return fail('Ungültige Angaben', 400, { fields: invalid })

	const submittedAt = new Date().toISOString()

	// Newsletter sign-ups: only forwarded to the double opt-in tool, not stored.
	// Fails silently by design — a lost sign-up is acceptable, an error for the visitor is not.
	if (form.sendToNewsletter) {
		const emailField = inputFields.find((field) => field.kind === 'email')
		const email = emailField && submitted.get(emailField.name)?.[0]

		if (!email) {
			console.error(`Newsletter form "${form.title}" has no email value; sign-up dropped.`)
		} else if (!isWebhookConfigured('newsletter')) {
			console.error('Newsletter sign-up dropped: FORM_WEBHOOK_NEWSLETTER_URL is not set.')
		} else {
			// Flat JSON (FluentCRM doesn't support nesting): all selected options of the checkbox groups.
			const choices = inputFields
				.filter((field) => field.kind === 'checkboxGroup')
				.flatMap((field) => submitted.get(field.name) ?? [])

			after(() =>
				sendFormWebhook('newsletter', { email, choices, form: form.title, submittedAt }),
			)
		}

		return Response.json({ ok: true }, { status: 202 })
	}

	const token = process.env.SANITY_API_WRITE_TOKEN
	if (!token) {
		console.error('Form submission rejected: SANITY_API_WRITE_TOKEN is not set.')
		return fail('Formular ist derzeit nicht verfügbar', 503)
	}

	const referer = request.headers.get('referer')
	let page: string | undefined
	try {
		page = referer ? new URL(referer).pathname : undefined
	} catch {
		page = undefined
	}

	const data = inputFields.map((field) => ({
		field: field.name,
		label: field.label,
		// one line per choice for checkbox groups
		value: (submitted.get(field.name) ?? []).join('\n'),
	}))

	try {
		await client.withConfig({ token, useCdn: false, stega: false }).create({
			_id: SUBMISSION_ID_PREFIX + crypto.randomUUID(),
			_type: 'form.submission',
			form: { _type: 'reference', _ref: form._id, _weak: true },
			formTitle: form.title,
			submittedAt,
			page,
			data: data.map((entry) => ({ _key: entry.field, _type: 'entry', ...entry })),
		})
	} catch (error) {
		console.error('Form submission could not be stored:', error)
		return fail('Speichern fehlgeschlagen', 500)
	}

	// Optional notification after the response; the Studio entry exists either way.
	if (isWebhookConfigured('notify')) {
		after(() =>
			sendFormWebhook('notify', {
				formId: form._id,
				form: form.title,
				submittedAt,
				page,
				data,
			}),
		)
	}

	return Response.json({ ok: true }, { status: 201 })
}
