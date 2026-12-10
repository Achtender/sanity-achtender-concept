import { PortableText, stegaClean } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import CustomHTML from '@/modules/custom-html'
import type { TextSection } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'

export default function ({
	eyebrow,
	intro,
	columns,
	ctas,
	images,
	layout = 'stacked',
	tone,
	...props
}: TextSection) {
	const hasIntro = !!eyebrow || !!intro?.length

	return (
		<Module
			className={cn('py-16 md:py-24', toneClassName(stegaClean(tone)))}
			{...props}
		>
			<div className="section space-y-8">
				<div
					className={cn(
						'grid gap-8',
						layout === 'sideHeading' &&
							hasIntro &&
							'md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
					)}
				>
					{hasIntro && (
						<header className="prose">
							<Eyebrow value={eyebrow} />
							<PortableText value={intro ?? []} />
						</header>
					)}

					<div className="space-y-6">
						{!!columns?.length && (
							<div
								className={cn(
									'grid gap-8',
									columns.length > 1 && 'md:grid-cols-2',
								)}
							>
								{columns.map((col: any, i: number) => (
									<div className="prose" key={i}>
										<PortableText
											value={col.content ?? []}
											components={{
												types: {
													'custom-html': ({ value }) => (
														<CustomHTML {...value} />
													),
													image: ({ value }) => (
														<Img
															className="w-full"
															image={value}
															width={1200}
															alt={value.alt ?? ''}
														/>
													),
												},
											}}
										/>
									</div>
								))}
							</div>
						)}
						<CTAList ctas={ctas} />
					</div>
				</div>

				{!!images?.length && (
					<div
						className={cn(
							'grid gap-4',
							images.length > 1 ? 'md:grid-cols-2' : '',
						)}
					>
						{images.map((image: any, i: number) => (
							<Img
								key={i}
								className="w-full"
								image={image}
								width={1200}
								alt={image.alt ?? ''}
							/>
						))}
					</div>
				)}
			</div>
		</Module>
	)
}
