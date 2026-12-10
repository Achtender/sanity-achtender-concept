import { cn } from '@/lib/utils'
import Img from '@/ui/img'

export function ProjectImage({
	image,
	width = 800,
	className,
}: {
	image?: any
	width?: number
	className?: string
}) {
	if (!image?.asset) return null
	return (
		<figure className={cn('self-start overflow-hidden bg-black/5', className)}>
			<Img
				className="aspect-video w-full object-cover"
				image={image}
				width={width}
				alt={image.alt ?? ''}
			/>
		</figure>
	)
}

export default function ProjectSection({
	label,
	children,
	className,
}: {
	label?: React.ReactNode
	children: React.ReactNode
	className?: string
}) {
	return (
		<div className={cn('section grid grid-cols-1 gap-6 lg:grid-cols-12', className)}>
			<div className="lg:col-span-1">
				{label && (
					<div className="technical text-sm uppercase opacity-60">{label}</div>
				)}
			</div>
			<div className="grid min-w-0 gap-6 lg:col-span-11">{children}</div>
		</div>
	)
}
