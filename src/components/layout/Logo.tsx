import { Link } from 'react-router'
import { brand } from '@/config/brand'
import { cn } from '@/lib/cn'

interface LogoProps {
  compact?: boolean
  to?: string
  className?: string
}

export function Logo({ compact, to = '/', className }: LogoProps) {
  return (
    <Link to={to} className={cn('block shrink-0 overflow-hidden rounded-xl bg-white shadow-sm', compact ? 'size-12 p-0.5' : 'px-2 py-1', className)}>
      <img
        src={brand.logo}
        alt={brand.fullName}
        width={brand.logoWidth}
        height={brand.logoHeight}
        className={compact ? 'size-full object-cover object-left' : 'h-16 w-auto'}
      />
    </Link>
  )
}
