import { Module, type ModuleBaseProps } from '@/modules'
import type { Prose } from '@/sanity/types'
import RichText from '@/ui/rich-text'

export default function ProseModule({
	content,
	context: _context,
	...props
}: Omit<Prose, '_type'> & ModuleBaseProps) {
	return (
		<Module className="wp-section" {...props}>
			<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
				<div className="col-span-2 md:col-span-10 lg:col-span-8">
					<RichText
						value={content}
						className="prose-headings:mt-10 prose-h2:text-3xl prose-h3:text-2xl"
					/>
				</div>
			</div>
		</Module>
	)
}
