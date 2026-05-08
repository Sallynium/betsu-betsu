'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { BillWithSplits, Member } from '@/lib/types'
import BillCard from './BillCard'

interface Props {
  initial: BillWithSplits[]
  members: Member[]
}

export default function BillList({ initial, members }: Props) {
  const [bills, setBills] = useState<BillWithSplits[]>(initial)
  const supabase = createClient()

  const fetchBills = useCallback(async () => {
    const { data } = await supabase
      .from('bills')
      .select('*, splits:bill_splits(*)')
      .order('created_at', { ascending: false })
    if (data) setBills(data as BillWithSplits[])
  }, [supabase])

  useEffect(() => {
    const channel = supabase
      .channel('bills-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bills' }, fetchBills)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bill_splits' }, fetchBills)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase, fetchBills])

  if (bills.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <span className="text-5xl mb-4">📋</span>
        <p className="text-sm">還沒有帳目</p>
        <p className="text-xs mt-1">點下方 ➕ 來新增第一筆</p>
      </div>
    )
  }

  return (
    <div>
      {bills.map(bill => (
        <BillCard key={bill.id} bill={bill} members={members} />
      ))}
    </div>
  )
}
