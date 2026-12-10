import 'server-only'

/**
 * Optional webhooks called by `/api/form-submit`. URLs live in environment
 * variables (never in Sanity: the dataset is public, and the URLs contain the
 * receiver's token). A hook without a URL is skipped.
 *
 * - `newsletter`: double opt-in tool (FluentCRM) — sends the confirmation email.
 * - `notify`: notification about every stored submission.
 */
const WEBHOOK_URLS = {
	newsletter: process.env.FORM_WEBHOOK_NEWSLETTER_URL,
	notify: process.env.FORM_WEBHOOK_NOTIFY_URL,
} as const

export type FormWebhook = keyof typeof WEBHOOK_URLS

const TIMEOUT_MS = 5000

export const isWebhookConfigured = (hook: FormWebhook) => Boolean(WEBHOOK_URLS[hook])

/**
 * POSTs `payload` as JSON. Never throws: failures are logged (without the
 * payload, which contains personal data) and reported as `false`.
 */
export async function sendFormWebhook(hook: FormWebhook, payload: object): Promise<boolean> {
	const url = WEBHOOK_URLS[hook]
	if (!url) return false

	try {
		const response = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify(payload),
			signal: AbortSignal.timeout(TIMEOUT_MS),
			cache: 'no-store',
		})
		if (!response.ok) {
			console.error(`Form webhook "${hook}" failed: HTTP ${response.status}`)
			return false
		}
		return true
	} catch (error) {
		console.error(`Form webhook "${hook}" failed:`, error instanceof Error ? error.message : error)
		return false
	}
}
