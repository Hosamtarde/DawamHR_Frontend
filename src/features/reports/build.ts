import { useMemo } from 'react'
import { useI18n } from '@/i18n'
import { dictionary } from './i18n'
import { ratingOf } from './utils'
import type {
  AnyReportRow,
  AttendanceRow,
  CellKind,
  ChartItem,
  Keyed,
  LeaveRow,
  PayrollRow,
  PerformanceRow,
  RatingKey,
  RecruitmentRow,
  ReportColumn,
  ReportKind,
  ReportView,
  TasksRow,
} from './types'

const round1 = (value: number) => Math.round(value * 10) / 10

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

const average = (values: number[]) => (values.length > 0 ? round1(sum(values) / values.length) : 0)

const percent = (part: number, whole: number) => (whole > 0 ? round1((part / whole) * 100) : 0)

const col = (key: string, label: string, kind: CellKind = 'text'): ReportColumn => ({ key, label, kind })

function groupBy<T>(
  rows: T[],
  nameOf: (row: T) => string,
  pick: (row: T) => number,
  reduce: (values: number[]) => number,
): ChartItem[] {
  const groups = new Map<string, number[]>()
  for (const row of rows) {
    const name = nameOf(row)
    groups.set(name, [...(groups.get(name) ?? []), pick(row)])
  }
  return [...groups]
    .map(([name, values]) => ({ label: name, value: reduce(values) }))
    .sort((a, b) => b.value - a.value)
}

export function useRatingLabel() {
  const { t } = useI18n(dictionary)
  return (key: RatingKey) => {
    switch (key) {
      case 'excellent':
        return t('rp.pf.r.excellent')
      case 'veryGood':
        return t('rp.pf.r.veryGood')
      case 'good':
        return t('rp.pf.r.good')
      case 'needsImprovement':
        return t('rp.pf.r.needsImprovement')
      case 'pending':
        return t('rp.pf.r.pending')
    }
  }
}

export function useReportView(kind: ReportKind, rows: readonly AnyReportRow[] | undefined): ReportView {
  const { t } = useI18n(dictionary)

  return useMemo<ReportView>(() => {
    const list: unknown = rows ?? []

    switch (kind) {
      case 'attendance': {
        const data = list as Keyed<AttendanceRow>[]
        return {
          title: t('rp.att.title'),
          columns: [
            col('employee', t('rp.col.employee')),
            col('department', t('rp.col.department')),
            col('present', t('rp.col.present'), 'number'),
            col('late', t('rp.col.late'), 'number'),
            col('absent', t('rp.col.absent'), 'number'),
            col('onLeave', t('rp.col.onLeave'), 'number'),
            col('hours', t('rp.col.hours'), 'number'),
            col('rate', t('rp.col.rate'), 'percent'),
          ],
          summary: [
            { label: t('rp.att.s.employees'), value: data.length, kind: 'number' },
            { label: t('rp.att.s.rate'), value: average(data.map((row) => row.rate)), kind: 'percent' },
            { label: t('rp.att.s.late'), value: sum(data.map((row) => row.late)), kind: 'number' },
            { label: t('rp.att.s.absent'), value: sum(data.map((row) => row.absent)), kind: 'number' },
          ],
          chartTitle: t('rp.att.chart'),
          chart: groupBy(data, (row) => row.department, (row) => row.rate, average),
          chartMax: 100,
          chartKind: 'percent',
        }
      }

      case 'leave': {
        const data = list as Keyed<LeaveRow>[]
        return {
          title: t('rp.lv.title'),
          columns: [
            col('employee', t('rp.col.employee')),
            col('department', t('rp.col.department')),
            col('leaveType', t('rp.col.leaveType')),
            col('total', t('rp.col.total'), 'number'),
            col('used', t('rp.col.used'), 'number'),
            col('remaining', t('rp.col.remaining'), 'number'),
            col('usage', t('rp.col.usage'), 'percent'),
          ],
          summary: [
            { label: t('rp.lv.s.total'), value: sum(data.map((row) => row.total)), kind: 'number' },
            { label: t('rp.lv.s.used'), value: sum(data.map((row) => row.used)), kind: 'number' },
            { label: t('rp.lv.s.remaining'), value: sum(data.map((row) => row.remaining)), kind: 'number' },
            { label: t('rp.lv.s.usage'), value: average(data.map((row) => row.usage)), kind: 'percent' },
          ],
          chartTitle: t('rp.lv.chart'),
          chart: groupBy(data, (row) => row.leaveType, (row) => row.used, sum),
          chartKind: 'number',
        }
      }

      case 'payroll': {
        const data = list as Keyed<PayrollRow>[]
        const people = new Map<string, ChartItem>()
        for (const row of data) {
          const key = JSON.stringify([row.employee, row.department])
          people.set(key, { label: row.employee, value: (people.get(key)?.value ?? 0) + row.net })
        }
        return {
          title: t('rp.pay.title'),
          columns: [
            col('employee', t('rp.col.employee')),
            col('department', t('rp.col.department')),
            col('month', t('rp.col.month')),
            col('basic', t('rp.col.basic'), 'money'),
            col('bonuses', t('rp.col.bonuses'), 'money'),
            col('deductions', t('rp.col.deductions'), 'money'),
            col('loan', t('rp.col.loan'), 'money'),
            col('net', t('rp.col.net'), 'money'),
          ],
          summary: [
            { label: t('rp.pay.s.net'), value: sum(data.map((row) => row.net)), kind: 'money' },
            { label: t('rp.pay.s.bonuses'), value: sum(data.map((row) => row.bonuses)), kind: 'money' },
            { label: t('rp.pay.s.deductions'), value: sum(data.map((row) => row.deductions)), kind: 'money' },
            { label: t('rp.pay.s.employees'), value: people.size, kind: 'number' },
          ],
          chartTitle: t('rp.pay.chartEmp'),
          chart: [...people.values()].sort((a, b) => b.value - a.value).slice(0, 8),
          chartKind: 'money',
        }
      }

      case 'performance': {
        const data = list as Keyed<PerformanceRow>[]
        const count = (key: RatingKey) => data.filter((row) => ratingOf(row.score) === key).length
        return {
          title: t('rp.pf.title'),
          columns: [
            col('employee', t('rp.col.employee')),
            col('department', t('rp.col.department')),
            col('plan', t('rp.col.plan')),
            col('score', t('rp.col.score'), 'number'),
            col('rating', t('rp.col.rating'), 'badge'),
          ],
          summary: [
            { label: t('rp.pf.s.reviews'), value: data.length, kind: 'number' },
            { label: t('rp.pf.s.average'), value: average(data.flatMap((row) => (row.score === null ? [] : [row.score]))), kind: 'number' },
            { label: t('rp.pf.s.excellent'), value: count('excellent'), kind: 'number' },
            { label: t('rp.pf.s.needs'), value: count('needsImprovement'), kind: 'number' },
          ],
          chartTitle: t('rp.pf.chart'),
          chart: [
            { label: t('rp.pf.r.excellent'), value: count('excellent') },
            { label: t('rp.pf.r.veryGood'), value: count('veryGood') },
            { label: t('rp.pf.r.good'), value: count('good') },
            { label: t('rp.pf.r.needsImprovement'), value: count('needsImprovement') },
          ],
          chartKind: 'number',
        }
      }

      case 'tasks': {
        const data = list as Keyed<TasksRow>[]
        const total = sum(data.map((row) => row.total))
        const done = sum(data.map((row) => row.done))
        return {
          title: t('rp.tk.title'),
          columns: [
            col('employee', t('rp.col.employee')),
            col('department', t('rp.col.department')),
            col('total', t('rp.col.total'), 'number'),
            col('todo', t('rp.col.todo'), 'number'),
            col('progress', t('rp.col.progress'), 'number'),
            col('done', t('rp.col.done'), 'number'),
            col('cancelled', t('rp.col.cancelled'), 'number'),
            col('overdue', t('rp.col.overdue'), 'number'),
            col('rate', t('rp.col.rate'), 'percent'),
          ],
          summary: [
            { label: t('rp.tk.s.total'), value: total, kind: 'number' },
            { label: t('rp.tk.s.done'), value: done, kind: 'number' },
            { label: t('rp.tk.s.overdue'), value: sum(data.map((row) => row.overdue)), kind: 'number' },
            { label: t('rp.tk.s.rate'), value: percent(done, total), kind: 'percent' },
          ],
          chartTitle: t('rp.tk.chart'),
          chart: groupBy(data, (row) => row.department, (row) => row.rate, average),
          chartMax: 100,
          chartKind: 'percent',
        }
      }

      case 'recruitment': {
        const data = list as Keyed<RecruitmentRow>[]
        const total = sum(data.map((row) => row.total))
        const accepted = sum(data.map((row) => row.accepted))
        return {
          title: t('rp.rc.title'),
          columns: [
            col('position', t('rp.col.position')),
            col('total', t('rp.col.total'), 'number'),
            col('pending', t('rp.col.pending'), 'number'),
            col('shortlisted', t('rp.col.shortlisted'), 'number'),
            col('interview', t('rp.col.interview'), 'number'),
            col('accepted', t('rp.col.accepted'), 'number'),
            col('rejected', t('rp.col.rejected'), 'number'),
          ],
          summary: [
            { label: t('rp.rc.s.total'), value: total, kind: 'number' },
            { label: t('rp.rc.s.accepted'), value: accepted, kind: 'number' },
            { label: t('rp.rc.s.rejected'), value: sum(data.map((row) => row.rejected)), kind: 'number' },
            { label: t('rp.rc.s.rate'), value: percent(accepted, total), kind: 'percent' },
          ],
          chartTitle: t('rp.rc.chart'),
          chart: [...data]
            .sort((a, b) => b.total - a.total)
            .map((row) => ({ label: row.position, value: row.total })),
          chartKind: 'number',
        }
      }
    }
  }, [kind, rows, t])
}
