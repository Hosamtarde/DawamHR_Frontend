import type { ReactNode } from 'react'
import { useAuth } from '@/app/auth/context'
import { HeroBanner } from '@/components/shared'
import { todayIso } from '@/features/attendance/utils'
import { useI18n } from '@/i18n'
import { formatDate, formatWeekday } from '@/lib/format'
import { dayPartOf } from '../hooks'
import { dictionary } from '../i18n'

interface DashboardHeroProps {
  summary: ReactNode
  actions?: ReactNode
}

export function DashboardHero({ summary, actions }: DashboardHeroProps) {
  const { t } = useI18n(dictionary)
  const { user } = useAuth()
  const today = todayIso()
  const name = user?.first_name ?? ''
  const part = dayPartOf()
  const title =
    part === 'morning' ? t('dash.morning', { name }) : part === 'afternoon' ? t('dash.afternoon', { name }) : t('dash.evening', { name })

  return (
    <HeroBanner
      eyebrow={t('dash.eyebrow', { weekday: formatWeekday(today), date: formatDate(today) })}
      title={title}
      summary={summary}
      actions={actions}
    />
  )
}
