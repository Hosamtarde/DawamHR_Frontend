import { useMutation, useQuery } from '@tanstack/react-query'
import { reportsApi } from './api'
import type { ReportFilters, ReportFormat, ReportKind } from './types'

export const reportsKey = ['reports'] as const

export function useDashboardReport() {
  return useQuery({
    queryKey: [...reportsKey, 'dashboard'],
    queryFn: () => reportsApi.dashboard(),
  })
}

export function useReportRows<K extends ReportKind>(kind: K, filters: ReportFilters) {
  return useQuery({
    queryKey: [...reportsKey, kind, filters],
    queryFn: () => reportsApi.rows(kind, filters),
  })
}

export function useDownloadReport() {
  return useMutation({
    mutationFn: (input: { kind: ReportKind; filters: ReportFilters; format: ReportFormat }) =>
      reportsApi.file(input.kind, input.filters, input.format),
  })
}
