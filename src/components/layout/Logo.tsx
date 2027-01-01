import { Link } from 'react-router'
import { brand } from '@/config/brand'
import { cn } from '@/lib/cn'

interface LogoProps {
  to?: string
  className?: string
}

export function Logo({ to = '/', className }: LogoProps) {
  return (
    <Link to={to} className={cn('block shrink-0', className)}>
      <img
        src={brand.logoTransparent}
        alt={brand.fullName}
        width={brand.logoTransparentWidth}
        height={brand.logoTransparentHeight}
        className="h-14 w-auto"
      />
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
        className={compact ? 'size-10 object-cover object-left' : 'h-15 w-auto'}
      />
    </Link>
  )
}
