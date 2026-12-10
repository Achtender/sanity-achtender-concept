import type { ModuleBaseProps } from '@/modules'
import type { Statement } from '@/sanity/types'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Section } from '@/ui/section'

export default function StatementModule({
	text,
	link,
	context: _context,
	...props
}: Omit<Statement, '_type'> & ModuleBaseProps) {
	return (
		<Section {...props}>
			<div className="wp-row grid! grid-cols-1 lg:grid-cols-12">
				<div className="lg:col-span-10">
					<p className="page-lead whitespace-pre-line">{text}</p>
				</div>
				{link ? (
					<div className="flex flex-col items-start justify-end lg:col-span-2 lg:items-end">
						<CMSLink link={link as ResolvedLink} />
					</div>
				) : null}
			</div>
		</Section>
	)
}
