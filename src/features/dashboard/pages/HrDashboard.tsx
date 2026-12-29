import { Link } from 'react-router'
import { AlarmClock, CalendarClock, ClipboardCheck, UserPlus, Video, type LucideIcon } from 'lucide-react'
import { StatCard, heroOutline, heroSolid } from '@/components/shared'
import { ButtonLink, Panel } from '@/components/ui'
import { RankedBars } from '@/features/reports/components/RankedBars'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate, formatDateTime, formatNumber } from '@/lib/format'
import { ApprovalsPanel } from '../components/ApprovalsPanel'
import { DashboardHero } from '../components/DashboardHero'
import { PanelBody } from '../components/PanelBody'
import { useHrDashboard } from '../hooks'
import { dictionary } from '../i18n'
import type { ScheduleKind } from '../types'

const kindIcon: Record<ScheduleKind, LucideIcon> = { interview: Video, deadline: AlarmClock }

const kindTint: Record<ScheduleKind, string> = {
  interview: 'bg-info-bg text-info',
  deadline: 'bg-warning-bg text-warning',
}

export function HrDashboard() {
  const { t } = useI18n(dictionary)
  const data = useHrDashboard()
  const loading = data.isPending
  const total = data.totals?.employees ?? 0
  const present = data.totals?.presentToday ?? 0
  const pendingCount = data.pending.length
  const summary =
    pendingCount || data.interviewsToday
      ? t('dash.summaryHr', { pending: pendingCount, interviews: data.interviewsToday })
      : t('dash.allClear')

  return (
    <div className="flex flex-col gap-8">
      <DashboardHero
        summary={summary}
        actions={
          <>
            <ButtonLink to="/employees/new" size="lg" icon={UserPlus} className={heroSolid}>
              {t('dash.addEmployee')}
            </ButtonLink>
            <ButtonLink to="/requests/approvals" size="lg" variant="ghost" icon={ClipboardCheck} className={heroOutline}>
              {t('dash.reviewRequests')}
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('dash.m.employees')}
          value={total}
          hint={t('dash.m.employeesHint', { n: data.pulse.length })}
          to="/employees"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.present')}
          value={total ? Math.round((present / total) * 100) : 0}
          suffix="%"
          hint={t('dash.m.presentHint', { n: present, total })}
          to="/attendance"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.pending')}
          value={pendingCount}
          hint={pendingCount ? t('dash.m.pendingHint', { n: data.oldestDays }) : t('dash.m.pendingNone')}
          to="/requests/approvals"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.interviews')}
          value={data.interviewsWeek}
          hint={t('dash.m.interviewsHint', { n: data.interviewsToday })}
          to="/recruitment/interviews"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <ApprovalsPanel requests={data.pending} loading={loading} error={data.isError} onRetry={data.refetch} />

        <Panel title={t('dash.today.title')} flush>
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={data.schedule.length === 0}
            icon={CalendarClock}
            emptyTitle={t('dash.today.empty')}
            onRetry={data.refetch}
          >
            <ul className="divide-y divide-ink-100">
              {data.schedule.map((event) => {
                const Icon = kindIcon[event.kind]
                const title =
                  event.kind === 'interview'
                    ? t('dash.ev.interview', { name: event.subject, job: event.extra ?? '' })
                    : t('dash.ev.deadline', { title: event.subject })
                return (
                  <li key={event.id}>
                    <Link
                      to={event.to}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-brand-50/50"
                    >
                      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', kindTint[event.kind])}>
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium text-ink-900">{title}</span>
                      <span className="tabular shrink-0 rounded-full bg-ink-50 px-2.5 py-1 text-sm font-medium text-ink-700">
                        {event.at.length > 10 ? formatDateTime(event.at) : formatDate(event.at)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </PanelBody>
        </Panel>
      </div>

      <Panel title={t('dash.dept.title')}>
        <PanelBody
          pending={loading}
          error={data.isError}
          empty={data.pulse.length === 0}
          icon={CalendarClock}
          emptyTitle={t('dash.dept.empty')}
          onRetry={data.refetch}
          rows={4}
        >
          <RankedBars
            max={100}
            format={(value) => `${formatNumber(value)}%`}
            items={data.pulse.map((row) => ({ label: row.department, value: row.presenceRate }))}
          />
        </PanelBody>
      </Panel>
    </div>
  )
}
