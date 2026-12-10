const longDate = new Intl.DateTimeFormat('de-DE', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'Europe/Berlin',
})

/** "24. November 2026" */
export const formatDate = (value?: string | Date | null): string => {
	if (!value) return ''
	const date = typeof value === 'string' ? new Date(value) : value
	if (Number.isNaN(date.getTime())) return ''
	return longDate.format(date)
}
