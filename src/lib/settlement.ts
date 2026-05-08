import { BillWithSplits, NetBalance, Transfer } from './types'

export function computeNetBalances(bills: BillWithSplits[]): NetBalance[] {
  const net: Record<number, number> = {}

  for (const bill of bills) {
    // Payer is owed the full total
    net[bill.payer_id] = (net[bill.payer_id] ?? 0) + bill.total
    // Each participant owes their split amount
    for (const split of bill.splits) {
      net[split.member_id] = (net[split.member_id] ?? 0) - split.amount
    }
  }

  return Object.entries(net).map(([id, n]) => ({
    memberId: Number(id),
    net: Math.round(n * 100) / 100,
  }))
}

export function minimumTransactions(balances: NetBalance[]): Transfer[] {
  const creditors = balances
    .filter(b => b.net > 0.01)
    .map(b => ({ ...b }))
    .sort((a, b) => b.net - a.net)

  const debtors = balances
    .filter(b => b.net < -0.01)
    .map(b => ({ ...b }))
    .sort((a, b) => a.net - b.net)

  const transfers: Transfer[] = []
  let i = 0
  let j = 0

  while (i < creditors.length && j < debtors.length) {
    const amount = Math.min(creditors[i].net, -debtors[j].net)
    transfers.push({
      from: debtors[j].memberId,
      to: creditors[i].memberId,
      amount: Math.round(amount * 100) / 100,
    })
    creditors[i].net -= amount
    debtors[j].net += amount
    if (creditors[i].net < 0.01) i++
    if (debtors[j].net > -0.01) j++
  }

  return transfers
}
