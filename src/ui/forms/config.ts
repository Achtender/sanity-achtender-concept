/**
 * Where forms are submitted to. The endpoint validates submissions and stores
 * them as private `form.submission` documents (see the route for details).
 */
export const FORM_SUBMIT_ENDPOINT = '/api/form-submit/'

/**
 * Hidden field that bots tend to fill in; submissions with a value are dropped.
 * Reserved: form fields must not use this name (validated in the `form` schema).
 */
export const HONEYPOT_FIELD = 'website_url'
