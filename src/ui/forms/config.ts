/**
 * Where forms are submitted to.
 *
 * TODO: Until an email service is configured, submissions go to a placeholder
 * endpoint that accepts and logs them but neither stores nor emails them
 * (same behaviour as the Payload prototype).
 */
export const FORM_SUBMIT_ENDPOINT = '/api/form-submit/'

/** Hidden field that bots tend to fill in; submissions with a value are dropped. */
export const HONEYPOT_FIELD = 'website_url'
