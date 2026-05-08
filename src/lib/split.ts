import { SplitEntry } from './types'

export interface SplitResult {
  memberId: number
  amount: number
}

export function calculateSplits(total: number, entries: SplitEntry[]): SplitResult[] {
  const checked = entries.filter(e => e.checked)
  const manual = checked.filter(e => e.manualAmount !== '')
  const auto = checked.filter(e => e.manualAmount === '')

  const manualTotal = manual.reduce((sum, e) => sum + parseFloat(e.manualAmount), 0)
  const remaining = total - manualTotal
  const autoAmount = auto.length > 0 ? remaining / auto.length : 0

  return checked.map(e => ({
    memberId: e.memberId,
    amount: e.manualAmount !== '' ? parseFloat(e.manualAmount) : autoAmount,
  }))
}

export function validateSplits(total: number, splits: SplitResult[]): boolean {
  const sum = splits.reduce((s, r) => s + r.amount, 0)
  return Math.abs(sum - total) < 0.02
}

export function getAutoAmount(total: number, entries: SplitEntry[]): number {
  const checked = entries.filter(e => e.checked)
  const manual = checked.filter(e => e.manualAmount !== '')
  const auto = checked.filter(e => e.manualAmount === '')
  if (auto.length === 0) return 0
  const manualTotal = manual.reduce((sum, e) => sum + parseFloat(e.manualAmount || '0'), 0)
  return (total - manualTotal) / auto.length
}
