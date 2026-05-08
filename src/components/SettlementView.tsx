'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Member, BillWithSplits } from '@/lib/types'
import { computeNetBalances, minimumTransactions } from '@/lib/settlement'

interface Props {
  initialBills: BillWithSplits[]
  members: Member[]
}

function fmt(n: number) {
  return n % 1 === 0 ? n.toLocaleString() : n.toFixed(2)
}

export default function SettlementView({ initialBills, members }: Props) {
  const [bills, setBills] = useState<BillWithSplits[]>(initialBills)
  const supabase = createClient()

  const getName = (id: number) => members.find(m => m.id === id)?.name ?? String(id)

  const fetchBills = useCallback(async () => {
    const { data } = await supabase
      .from('bills')
      .select('*, splits:bill_splits(*)')
      .order('created_at', { ascending: false })
    if (data) setBills(data as BillWithSplits[])
  }, [supabase])

  useEffect(() => {
    const channel = supabase
      .channel('settlement-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bills' }, fetchBills)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bill_splits' }, fetchBills)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase, fetchBills])

  const balances = computeNetBalances(bills)
  const transfers = minimumTransactions(balances)

  const allBalances = members.map(m => ({
    name: m.name,
    net: balances.find(b => b.memberId === m.id)?.net ?? 0,
  }))

  return (
    <div className="px-4 pt-5 space-y-6 pb-6">
      {/* Summary */}
      <div className="bg-[#E5D3B3]/40 border border-[#C7B7A3]/40 rounded-2xl px-4 py-3">
        <p className="text-xs text-[#7D8E95] font-medium">
          共 {bills.length} 筆帳目・需 {transfers.length} 次轉帳結清
        </p>
      </div>

      {/* Net balances */}
      <section>
        <h2 className="text-xs font-bold text-[#C7B7A3] uppercase tracking-wider mb-3">各人餘額</h2>
        <div className="space-y-2">
          {allBalances.map(({ name, net }) => (
            <div
              key={name}
              className="flex justify-between items-center bg-white border border-[#C7B7A3]/30 rounded-xl px-4 py-3 shadow-sm"
            >
              <span className="font-semibold text-[#3D3D3D]">{name}</span>
              <div className="flex items-center gap-1.5">
                {net !== 0 && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    net > 0 ? 'bg-[#5B7B61]/15 text-[#5B7B61]' : 'bg-[#B35D58]/15 text-[#B35D58]'
                  }`}>
                    {net > 0 ? '收款方' : '付款方'}
                  </span>
                )}
                <span className={`font-bold text-base ${
                  net > 0 ? 'text-[#5B7B61]' : net < 0 ? 'text-[#B35D58]' : 'text-gray-400'
                }`}>
                  {net === 0 ? '持平' : `${net > 0 ? '+' : ''}$${fmt(Math.abs(net))}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Minimum transfers */}
      <section>
        <h2 className="text-xs font-bold text-[#C7B7A3] uppercase tracking-wider mb-3">
          最少轉帳（{transfers.length} 筆）
        </h2>
        {transfers.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-[#C7B7A3]">
            <span className="text-4xl mb-3">🎉</span>
            <p className="text-sm font-medium">大家已經結清了！</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transfers.map((t, i) => (
              <div
                key={i}
                className="flex items-center bg-white border border-[#C7B7A3]/30 rounded-xl px-4 py-3.5 shadow-sm gap-2 overflow-hidden"
              >
                <span className="font-semibold text-[#3D3D3D] whitespace-nowrap shrink-0 text-sm">
                  {getName(t.from)}
                </span>
                <div className="flex-1 flex items-center gap-1 min-w-0">
                  <div className="flex-1 h-px bg-[#C7B7A3]/40" />
                  <span className="text-[#C7B7A3] text-xs shrink-0">→</span>
                  <div className="flex-1 h-px bg-[#C7B7A3]/40" />
                </div>
                <span className="font-semibold text-[#3D3D3D] whitespace-nowrap shrink-0 text-sm">
                  {getName(t.to)}
                </span>
                <span className="font-bold text-[#7D8E95] text-sm whitespace-nowrap shrink-0 ml-1">
                  ${fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
