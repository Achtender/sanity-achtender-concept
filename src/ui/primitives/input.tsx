import { cn } from '@/lib/utils'
import * as React from 'react'

export const fieldClassName =
  'w-full min-w-0 border-0 border-b border-black bg-transparent px-0 text-sm font-body text-foreground placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-black focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive'

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className,
  type,
  ...props
}) => (
  <input
    data-slot="input"
    className={cn(fieldClassName, 'h-10', className)}
    type={type}
    {...props}
  />
)

export { Input }
