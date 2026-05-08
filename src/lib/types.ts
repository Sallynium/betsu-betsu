export interface Member {
  id: number
  name: string
}

export interface Bill {
  id: string
  title: string
  total: number
  payer_id: number
  created_at: string
}

export interface BillSplit {
  id: string
  bill_id: string
  member_id: number
  amount: number
}

export interface BillWithSplits extends Bill {
  splits: BillSplit[]
}

export interface SplitEntry {
  memberId: number
  checked: boolean
  manualAmount: string // '' = auto-split
}

export interface NetBalance {
  memberId: number
  net: number
}

export interface Transfer {
  from: number
  to: number
  amount: number
}
