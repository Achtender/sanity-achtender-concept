import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import { Module, type ModuleBaseProps } from '@/modules'
import type { FormBlock } from '@/sanity/types'
import { PageBackground } from '@/ui/brand/page-background'
import { FormRenderer, type FormDocument } from '@/ui/forms/form-renderer'
import RichText, { hasRichText } from '@/ui/rich-text'

export default function FormBlockModule({
	form,
	heading,
	intro,
	appearance,
	context: _context,
	...props
}: Omit<FormBlock, '_type' | 'form'> & {
	form?: FormDocument | null
} & ModuleBaseProps) {
	if (!form?._id) return null

	const isCard = stegaClean(appearance) === 'card'
	const hasIntro = Boolean(heading) || hasRichText(intro)

	return (
		<Module className="wp-section" {...props}>
			<div className="wp-row">
				<div
					className={cn(
						'relative',
						isCard && 'page-bg-form-card px-6 py-12 md:px-12 md:py-16',
					)}
				>
					{isCard ? <PageBackground variant="form-card" /> : null}
					<div className="relative z-0 grid grid-cols-2 gap-8 md:grid-cols-12">
						{hasIntro ? (
							<div className="col-span-2 flex flex-col gap-4 md:col-span-4">
								{heading ? (
									<h2 className="page-h2-balance">{heading}</h2>
								) : null}
								<RichText value={intro} />
							</div>
						) : null}
						<div
							className={cn(
								'col-span-2',
								hasIntro ? 'md:col-span-8' : 'md:col-span-10 lg:col-span-8',
							)}
						>
							<FormRenderer form={form} />
						</div>
					</div>
				</div>
			</div>
		</Module>
	)
}
