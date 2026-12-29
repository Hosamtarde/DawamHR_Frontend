import { cn } from '@/lib/cn'
import type { ChartItem } from '../types'

interface RankedBarsProps {
  items: ChartItem[]
  format: (value: number) => string
  max?: number
  className?: string
}

export function RankedBars({ items, format, max, className }: RankedBarsProps) {
  const ceiling = max ?? Math.max(1, ...items.map((item) => item.value))

  return (
    <ul className={cn('space-y-3', className)}>
      {items.map((item) => {
        const width = Math.max(0, Math.min(100, (item.value / ceiling) * 100))
        return (
          <li key={item.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 truncate text-sm text-ink-700 sm:w-40" title={item.label}>
              {item.label}
            </span>
            <div aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-100">
              <div className="h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${width}%` }} />
            </div>
            <span className="tabular w-24 shrink-0 text-end text-sm text-ink-900">{format(item.value)}</span>
          </li>
        )
      })}
    </ul>
  )
}
