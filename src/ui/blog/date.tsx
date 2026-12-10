export default function ({
	date,
	...props
}: { date?: string } & React.ComponentProps<'time'>) {
	if (!date) return null

	return (
		<time dateTime={date} {...props}>
			{format(new Date(date.replaceAll('-', '/')))}
		</time>
	)
}

const { format } = new Intl.DateTimeFormat('de-DE', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'Europe/Berlin',
})
