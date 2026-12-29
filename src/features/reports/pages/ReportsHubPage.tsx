import { Banknote, CalendarCheck2, ListChecks, Target, UserSearch, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { StatCard } from '@/components/shared'
import { ErrorState, Panel, Skeleton } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatNumber } from '@/lib/format'
import { RankedBars } from '../components/RankedBars'
import { useDashboardReport } from '../hooks'
import { dictionary } from '../i18n'

interface ReportCard {
  to: string
  icon: LucideIcon
  title: string
  description: string
  hrOnly: boolean
}

export function ReportsHubPage() {
  const { t } = useI18n(dictionary)
  const { role } = useAuth()
  const dashboard = useDashboardReport()

  const cards: ReportCard[] = [
    { to: '/reports/attendance', icon: CalendarCheck2, title: t('rp.att.title'), description: t('rp.att.desc'), hrOnly: false },
    { to: '/reports/leave', icon: Users, title: t('rp.lv.title'), description: t('rp.lv.desc'), hrOnly: false },
    { to: '/reports/performance', icon: Target, title: t('rp.pf.title'), description: t('rp.pf.desc'), hrOnly: false },
    { to: '/reports/tasks', icon: ListChecks, title: t('rp.tk.title'), description: t('rp.tk.desc'), hrOnly: false },
    { to: '/reports/payroll', icon: Banknote, title: t('rp.pay.title'), description: t('rp.pay.desc'), hrOnly: true },
    { to: '/reports/recruitment', icon: UserSearch, title: t('rp.rc.title'), description: t('rp.rc.desc'), hrOnly: true },
  ]
  const visible = cards.filter((card) => !card.hrOnly || role === 'hr_admin')

  const totals = dashboard.data?.totals
  const pulse = dashboard.data?.pulse ?? []

  return (
    <div className="space-y-6">
      <PageHeader title={t('rp.hub.title')} description={t('rp.hub.desc')} />

      {dashboard.isError ? (
        <ErrorState onRetry={() => void dashboard.refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t('rp.hub.people')} value={totals?.employees ?? 0} loading={dashboard.isPending} />
            <StatCard label={t('rp.hub.present')} value={totals?.presentToday ?? 0} loading={dashboard.isPending} />
            <StatCard label={t('rp.hub.pending')} value={totals?.pendingRequests ?? 0} loading={dashboard.isPending} />
            <StatCard label={t('rp.hub.overdue')} value={totals?.overdueTasks ?? 0} loading={dashboard.isPending} />
          </div>

          <Panel title={t('rp.hub.presence')} description={t('rp.hub.presenceDesc')}>
            {dashboard.isPending ? (
              <Skeleton className="h-40" />
            ) : pulse.length === 0 ? (
              <p className="text-sm text-ink-500">{t('rp.empty')}</p>
            ) : (
              <RankedBars
                items={pulse.map((row) => ({ label: row.department, value: row.presenceRate }))}
                max={100}
                format={(value) => `${formatNumber(value)}%`}
              />
            )}
          </Panel>
        </>
      )}

      <Panel title={t('rp.hub.reports')}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="flex gap-3 rounded-surface border border-ink-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-card-hover"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-brand-50 text-brand-700">
                <card.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-ink-900">{card.title}</span>
                <span className="mt-0.5 block text-sm text-ink-500">{card.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  )
}
