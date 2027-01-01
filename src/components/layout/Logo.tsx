import { Link } from 'react-router'
import { brand } from '@/config/brand'
import { cn } from '@/lib/cn'

interface LogoProps {
  to?: string
  className?: string
}

export function Logo({ to = '/', className }: LogoProps) {
  return (
    <Link to={to} className={cn('block shrink-0 overflow-hidden rounded-xl bg-white px-2 py-1 shadow-sm', className)}>
      <img src={brand.logo} alt={brand.fullName} width={brand.logoWidth} height={brand.logoHeight} className="h-16 w-auto" />
    </Link>
  )
}

export function LogoOnDark({ compact, to = '/', className }: LogoProps & { compact?: boolean }) {
  return (
    <Link to={to} className={cn('block shrink-0', className)}>
      <img
        src={brand.logoOnDark}
        alt={brand.name}
        width={brand.logoOnDarkWidth}
        height={brand.logoOnDarkHeight}
        className={compact ? 'size-10 object-cover object-left' : 'h-10 w-auto'}
      />
    </Link>
  )
}
