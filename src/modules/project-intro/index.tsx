import { PortableText } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import CustomHTML from '@/modules/custom-html'
import type { ProjectIntro } from '@/sanity/types'
import Img from '@/ui/img'
import ProjectSection, { ProjectImage } from '@/ui/project-section'

export default function ({
	label,
	heading,
	content,
	imageOne,
	imageTwo,
	imageThree,
	tone,
	...props
}: ProjectIntro) {
	return (
		<Module className={cn('py-16 md:py-20', toneClassName(tone))} {...props}>
			<ProjectSection label={label || 'Details'}>
				<div className="page-pattern-grid-reverse">
					{imageOne ? <ProjectImage image={imageOne} /> : <div />}
					<div className="flex flex-col gap-6">
						{heading && <h2 className="h3">{heading}</h2>}
						<div className="prose">
							<PortableText
								value={content ?? []}
								components={{
									types: {
										image: ({ value }) => (
											<figure>
												<Img
													className="w-full"
													image={value}
													width={1000}
													alt={value.alt ?? ''}
												/>
											</figure>
										),
										'custom-html': ({ value }) => <CustomHTML {...value} />,
									},
								}}
							/>
						</div>
					</div>
				</div>

				{(imageTwo || imageThree) && (
					<div className="page-pattern-grid">
						{imageTwo ? <ProjectImage image={imageTwo} /> : <div />}
						{imageThree ? <ProjectImage image={imageThree} /> : <div />}
					</div>
				)}
			</ProjectSection>
		</Module>
	)
}
