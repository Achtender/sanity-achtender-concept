import { cn } from '@/lib/utils'
import * as React from 'react'

import { fieldClassName } from './input'

const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className,
  ...props
}) => (
  <textarea
    data-slot="textarea"
    className={cn(fieldClassName, 'field-sizing-content min-h-27 py-3', className)}
    {...props}
  />
)

export { Textarea }
