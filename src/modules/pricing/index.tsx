import { PortableText } from 'next-sanity'
import { cn } from '@/lib/utils'
import { Module } from '@/modules'
import type { Pricing } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'

export default function ({ eyebrow, intro, plans, note, ...props }: Pricing) {
	return (
		<Module className="section space-y-8" {...props}>
			{(eyebrow || intro?.length) && (
				<header className="prose">
					<Eyebrow value={eyebrow} />
					<PortableText value={intro ?? []} />
				</header>
			)}

			<ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
				{plans?.map((plan: any, key: number) => (
					<li
						key={key}
						className={cn(
							'flex flex-col gap-4 rounded border p-6',
							plan.highlighted && 'ring-2 ring-current',
						)}
					>
						<div>
							<p className="h4">{plan.name}</p>
							{plan.label && <p className="text-sm opacity-70">{plan.label}</p>}
						</div>
						{(plan.priceMonthly || plan.priceYearly) && (
							<div className="space-y-1">
								{plan.priceMonthly && <p className="text-2xl font-semibold">{plan.priceMonthly} <span className="text-sm font-normal opacity-70">/ Monat</span></p>}
								{plan.priceYearly && <p className="text-sm opacity-70">{plan.priceYearly} / Jahr</p>}
							</div>
						)}
						{plan.description && <p className="text-sm opacity-80">{plan.description}</p>}
						{!!plan.features?.length && (
							<ul className="mt-auto space-y-2 text-sm">
								{plan.features.map((f: string, i: number) => (
									<li key={i} className="flex gap-2"><span aria-hidden>✓</span>{f}</li>
								))}
							</ul>
						)}
						<CTAList ctas={plan.ctas} />
					</li>
				))}
			</ul>

			{note?.length && (
				<div className="prose text-sm opacity-80">
					<PortableText value={note} />
				</div>
			)}
		</Module>
	)
}
