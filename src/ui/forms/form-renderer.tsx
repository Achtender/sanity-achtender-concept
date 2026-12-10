'use client'

import { stegaClean } from 'next-sanity'
import { useId, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { cn } from '@/lib/utils'
import { ArrowIcon } from '@/ui/arrow-link'
import { Checkbox } from '@/ui/primitives/checkbox'
import { fieldClassName, Input } from '@/ui/primitives/input'
import { Textarea } from '@/ui/primitives/textarea'
import RichText from '@/ui/rich-text'
import { FORM_SUBMIT_ENDPOINT, HONEYPOT_FIELD } from './config'

export type FormField = {
	_key: string
	kind?:
		| 'text'
		| 'email'
		| 'number'
		| 'textarea'
		| 'select'
		| 'checkbox'
		| 'checkboxGroup'
		| 'message'
		| string
	name?: string
	label?: string
	required?: boolean
	width?: number
	placeholder?: string
	defaultValue?: string
	options?: { _key?: string; label?: string; value?: string }[]
	message?: any[]
}

export type FormDocument = {
	_id: string
	title?: string
	submitButtonLabel?: string
	confirmationMessage?: any[]
	fields?: FormField[]
}

type Values = Record<string, string | number | boolean | string[] | undefined>

type Props = {
	form: FormDocument
	/** `compact` uses smaller gaps and label hints, e.g. for the newsletter form in the footer. */
	appearance?: 'default' | 'compact'
	className?: string
}

/** Field widths are percentages, the form uses a 12 column grid. */
const fieldWidth = (width?: number | null): React.CSSProperties | undefined => {
	if (!width || width >= 100) return undefined
	const span = Math.max(1, Math.round((width / 100) * 12))
	return { gridColumn: `span ${span} / span ${span}` }
}

const kindOf = (field: FormField) => stegaClean(field.kind) ?? 'text'

const defaultValues = (fields: FormField[] = []): Values =>
	Object.fromEntries(
		fields
			.filter((field) => field.name && kindOf(field) !== 'message')
			.map((field) => [
				// same key as `register()` below, which also uses the cleaned name
				stegaClean(field.name) as string,
				field.defaultValue ??
					(kindOf(field) === 'checkbox'
						? false
						: kindOf(field) === 'checkboxGroup'
							? []
							: ''),
			]),
	)

export function FormRenderer({ form, appearance = 'default', className }: Props) {
	const formId = useId()
	const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
		'idle',
	)
	const fields = form.fields ?? []
	const isCompact = appearance === 'compact'
	// In the compact form the submit arrow sits right of the first email field.
	const inlineSubmitIndex = isCompact
		? fields.findIndex((field) => kindOf(field) === 'email')
		: -1
	// The contact form uses 24px bold labels and underlined fields,
	// the newsletter form in the footer small labels and boxed fields.
	const labelClass = isCompact
		? 'text-sm font-strong leading-[1.2]'
		: 'font-heading text-2xl font-bold leading-[1.2]'
	const compactFieldClass =
		'w-full min-w-0 rounded-[2px] border border-foreground/50 bg-white px-4 text-sm font-body text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-black disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive'

	const {
		control,
		formState: { errors },
		handleSubmit,
		register,
	} = useForm<Values>({ defaultValues: defaultValues(fields) })

	const onSubmit = async (values: Values) => {
		setStatus('loading')

		const { [HONEYPOT_FIELD]: honeypot, ...rest } = values
		// Multiple choices stay a list (option labels may contain commas). `stegaClean`
		// removes the invisible Visual Editing markers that option labels carry in draft mode.
		const submissionData = Object.entries(rest).map(([field, value]) => ({
			field,
			value:
				typeof value === 'boolean'
					? value
						? 'Ja'
						: 'Nein'
					: Array.isArray(value)
						? value.map((item) => stegaClean(item))
						: stegaClean(String(value ?? '')),
		}))

		try {
			const response = await fetch(FORM_SUBMIT_ENDPOINT, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					form: form._id,
					submissionData,
					[HONEYPOT_FIELD]: honeypot,
				}),
			})

			if (!response.ok) throw new Error(`Status ${response.status}`)
			setStatus('success')
		} catch (error) {
			console.warn(error)
			setStatus('error')
		}
	}

	if (status === 'success') {
		return (
			<div role="status" className={cn('flex flex-col gap-2', className)}>
				{form.confirmationMessage?.length ? (
					<RichText value={form.confirmationMessage} />
				) : (
					<p className="text-base">Vielen Dank! Wir melden uns bei Ihnen.</p>
				)}
			</div>
		)
	}

	const submitLabel =
		status === 'loading'
			? 'Wird gesendet …'
			: form.submitButtonLabel || 'Absenden'

	const submitButton = (
		<button
			type="submit"
			disabled={status === 'loading'}
			className={cn(
				'group flex shrink-0 items-center transition-colors disabled:opacity-50',
				isCompact
					? 'size-12 justify-center rounded-[2px] bg-secondary text-foreground hover:bg-foreground hover:text-secondary'
					: 'min-h-11 w-max rounded bg-primary px-4 text-sm font-strong text-primary-foreground hover:bg-primary/90',
			)}
		>
			{isCompact ? (
				<>
					<ArrowIcon size={20} />
					<span className="sr-only">{submitLabel}</span>
				</>
			) : (
				submitLabel
			)}
		</button>
	)

	const errorText = (name: string) =>
		errors[name] ? (
			<p id={`${formId}-${name}-error`} className="text-sm text-destructive">
				Bitte füllen Sie dieses Feld aus.
			</p>
		) : null

	const renderField = (field: FormField, index: number) => {
		const kind = kindOf(field)

		if (kind === 'message') {
			return field.message?.length ? (
				<div
					key={field._key ?? index}
					className={cn('col-span-12', isCompact ? 'text-base' : 'text-sm')}
				>
					<RichText value={field.message} />
				</div>
			) : null
		}

		const name = stegaClean(field.name) ?? `field-${index}`
		const { label, required } = field
		const id = `${formId}-${name}`
		const describedBy = errors[name] ? `${id}-error` : undefined
		const labelText = (
			<>
				{label}
				{required ? <span aria-hidden> *</span> : null}
			</>
		)

		const wrapperClass = cn('col-span-12 flex flex-col', isCompact ? 'gap-2' : 'gap-4')

		switch (kind) {
			case 'checkbox':
				return (
					<div
						key={field._key ?? index}
						className="col-span-12 flex flex-row items-start gap-3"
					>
						<Controller
							control={control}
							name={name}
							rules={{ required: Boolean(required) }}
							render={({ field: { onChange, value } }) => (
								<Checkbox
									id={id}
									checked={Boolean(value)}
									onCheckedChange={(checked) => onChange(checked === true)}
									aria-invalid={Boolean(errors[name])}
									aria-describedby={describedBy}
									className="mt-0.5"
								/>
							)}
						/>
						<div className="flex flex-col gap-1">
							<label
								htmlFor={id}
								// The leading comes after the text size: tailwind-merge drops it otherwise.
								className={
									isCompact
										? 'font-body text-sm leading-5'
										: 'text-base leading-snug font-strong'
								}
							>
								{labelText}
							</label>
							{errorText(name)}
						</div>
					</div>
				)

			case 'checkboxGroup':
				return (
					<fieldset
						key={field._key ?? index}
						className="col-span-12 flex flex-col gap-3"
						aria-describedby={describedBy}
					>
						{/* In the compact form the intro text explains the options, the legend is for screen readers. */}
						<legend className={isCompact ? 'sr-only' : cn('mb-3', labelClass)}>
							{labelText}
						</legend>
						<Controller
							control={control}
							name={name}
							rules={{
								validate: (value) =>
									!required ||
									(Array.isArray(value) && value.length > 0) ||
									'required',
							}}
							render={({ field: { onChange, value } }) => {
								const selected = Array.isArray(value) ? value : []
								return (
									<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
										{field.options?.map((option, optionIndex) => {
											const optionId = `${id}-${optionIndex}`
											const optionLabel = option.label ?? ''
											return (
												<div
													key={option._key ?? optionIndex}
													className="flex items-center gap-3"
												>
													<Checkbox
														id={optionId}
														checked={selected.includes(optionLabel)}
														onCheckedChange={(checked) =>
															onChange(
																checked === true
																	? [...selected, optionLabel]
																	: selected.filter((item) => item !== optionLabel),
															)
														}
													/>
													<label htmlFor={optionId} className="text-base font-body">
														{optionLabel}
													</label>
												</div>
											)
										})}
									</div>
								)
							}}
						/>
						{errors[name] ? (
							<p id={`${id}-error`} className="text-sm text-destructive">
								Bitte wählen Sie mindestens eine Option.
							</p>
						) : null}
					</fieldset>
				)

			case 'select':
				return (
					<div
						key={field._key ?? index}
						className={wrapperClass}
						style={fieldWidth(field.width)}
					>
						<label htmlFor={id} className={labelClass}>
							{labelText}
						</label>
						<select
							id={id}
							className={cn(
								fieldClassName,
								'h-10 appearance-none bg-[length:12px]',
								isCompact && compactFieldClass,
							)}
							aria-invalid={Boolean(errors[name])}
							aria-describedby={describedBy}
							{...register(name, { required: Boolean(required) })}
						>
							<option value="">{field.placeholder || 'Bitte auswählen'}</option>
							{field.options?.map((option) => (
								<option key={option._key ?? option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
						{errorText(name)}
					</div>
				)

			case 'textarea':
				return (
					<div
						key={field._key ?? index}
						className={wrapperClass}
						style={fieldWidth(field.width)}
					>
						<label htmlFor={id} className={labelClass}>
							{labelText}
						</label>
						<Textarea
							id={id}
							placeholder={field.placeholder}
							className={isCompact ? compactFieldClass : undefined}
							aria-invalid={Boolean(errors[name])}
							aria-describedby={describedBy}
							{...register(name, { required: Boolean(required) })}
						/>
						{errorText(name)}
					</div>
				)

			default: {
				const type = kind === 'email' ? 'email' : kind === 'number' ? 'number' : 'text'
				const autoComplete =
					kind === 'email'
						? 'email'
						: /name/i.test(name)
							? 'name'
							: /phone|telefon/i.test(name)
								? 'tel'
								: undefined

				const input = (
					<Input
						id={id}
						type={type}
						autoComplete={autoComplete}
						placeholder={field.placeholder}
						className={isCompact ? cn(compactFieldClass, 'h-12') : undefined}
						aria-invalid={Boolean(errors[name])}
						aria-describedby={describedBy}
						{...register(name, {
							required: Boolean(required),
							pattern: type === 'email' ? /^\S+@\S+\.\S+$/ : undefined,
						})}
					/>
				)

				return (
					<div
						key={field._key ?? index}
						className={wrapperClass}
						style={fieldWidth(field.width)}
					>
						<label htmlFor={id} className={labelClass}>
							{labelText}
						</label>
						{index === inlineSubmitIndex ? (
							<div className="flex flex-row items-center gap-3">
								{input}
								{submitButton}
							</div>
						) : (
							input
						)}
						{errorText(name)}
					</div>
				)
			}
		}
	}

	return (
		<form
			noValidate
			onSubmit={handleSubmit(onSubmit)}
			className={cn(
				'relative grid grid-cols-12',
				isCompact ? 'gap-x-3 gap-y-5 sm:gap-x-6' : 'gap-x-6 gap-y-5',
				className,
			)}
		>
			{fields.map(renderField)}

			{/* Honeypot: hidden from people, often filled in by bots. */}
			<div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
				<label htmlFor={`${formId}-${HONEYPOT_FIELD}`}>Bitte leer lassen</label>
				<input
					id={`${formId}-${HONEYPOT_FIELD}`}
					tabIndex={-1}
					autoComplete="off"
					{...register(HONEYPOT_FIELD)}
				/>
			</div>

			{/* Only rendered when there is something in it: an empty row would add a grid gap. */}
			{inlineSubmitIndex < 0 || status === 'error' ? (
				<div className="col-span-12 flex flex-col gap-3">
					{inlineSubmitIndex < 0 ? submitButton : null}

					{status === 'error' ? (
						<p role="alert" className="text-sm text-destructive">
							Das hat leider nicht geklappt. Bitte versuchen Sie es später erneut
							oder schreiben Sie uns direkt eine E-Mail.
						</p>
					) : null}
				</div>
			) : null}
		</form>
	)
}
