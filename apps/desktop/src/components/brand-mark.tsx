import { cn } from '@/lib/utils'

// The ENTI three-line mark, shared with the ENTI web product.
export function BrandMark({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn('inline-flex size-14 shrink-0 items-center justify-center text-foreground', className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        className="size-full"
        fill="none"
        stroke="currentColor"
        strokeLinecap="butt"
        strokeWidth="2.4"
        viewBox="0 0 30 30"
      >
        <line x1="12.5" x2="17.5" y1="8" y2="8" />
        <line x1="7.5" x2="22.5" y1="15" y2="15" />
        <line x1="10.5" x2="19.5" y1="22" y2="22" />
      </svg>
    </span>
  )
}
