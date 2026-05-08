'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Member, BillWithSplits, SplitEntry } from '@/lib/types'
import { calculateSplits, validateSplits, getAutoAmount } from '@/lib/split'

interface Props {
  members: Member[]
  bill?: BillWithSplits
}

export default function BillForm({ members, bill }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const isEdit = !!bill

  const [title, setTitle] = useState(bill?.title ?? '')
  const [total, setTotal] = useState(bill ? String(bill.total) : '')
  const [payerId, setPayerId] = useState<number>(bill?.payer_id ?? members[0]?.id ?? 1)
  const [entries, setEntries] = useState<SplitEntry[]>(() =>
    members.map(m => {
      const existing = bill?.splits.find(s => s.member_id === m.id)
      return {
        memberId: m.id,
        checked: bill ? !!existing : true,
        manualAmount: existing ? String(existing.amount) : '',
      }
    })
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const totalNum = parseFloat(total) || 0
  const checkedEntries = entries.filter(e => e.checked)
  const splits = checkedEntries.length > 0 ? calculateSplits(totalNum, entries) : []
  const autoAmt = getAutoAmount(totalNum, entries)

  function toggleMember(id: number) {
    setEntries(prev =>
      prev.map(e => e.memberId === id ? { ...e, checked: !e.checked, manualAmount: '' } : e)
    )
  }

  function setManual(id: number, value: string) {
    setEntries(prev =>
      prev.map(e => e.memberId === id ? { ...e, manualAmount: value } : e)
    )
  }

  function clearManual(id: number) {
    setEntries(prev =>
      prev.map(e => e.memberId === id ? { ...e, manualAmount: '' } : e)
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!title.trim()) { setError('請輸入項目名稱'); return }
    if (totalNum <= 0) { setError('請輸入正確的總金額'); return }
    if (checkedEntries.length === 0) { setError('請至少勾選一位分攤成員'); return }
    if (!validateSplits(totalNum, splits)) {
      setError(`分攤金額加總（${splits.reduce((s, r) => s + r.amount, 0).toFixed(2)}）不等於總金額`)
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        const { error: updateErr } = await supabase
          .from('bills')
          .update({ title: title.trim(), total: totalNum, payer_id: payerId })
          .eq('id', bill!.id)
        if (updateErr) throw updateErr

        await supabase.from('bill_splits').delete().eq('bill_id', bill!.id)
        await supabase.from('bill_splits').insert(
          splits.map(s => ({
            bill_id: bill!.id,
            member_id: s.memberId,
            amount: Math.round(s.amount * 100) / 100,
          }))
        )
      } else {
        const { data: newBill, error: insertErr } = await supabase
          .from('bills')
          .insert({ title: title.trim(), total: totalNum, payer_id: payerId })
          .select()
          .single()
        if (insertErr || !newBill) throw insertErr ?? new Error('insert failed')

        await supabase.from('bill_splits').insert(
          splits.map(s => ({
            bill_id: newBill.id,
            member_id: s.memberId,
            amount: Math.round(s.amount * 100) / 100,
          }))
        )
      }
      router.push('/')
      router.refresh()
    } catch {
      setError('儲存失敗，請重試')
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!bill) return
    if (!confirm('確定要刪除這筆帳目？此動作無法復原。')) return
    await supabase.from('bills').delete().eq('id', bill.id)
    router.push('/')
    router.refresh()
  }

  const autoAmtDisplay = autoAmt > 0 ? `$${(Math.round(autoAmt * 100) / 100).toFixed(2)}` : '—'

  return (
    <form onSubmit={handleSubmit} className="px-4 pt-5 pb-10 space-y-5">
      {/* Title */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">項目名稱</label>
        <input
          className="w-full border border-[#C7B7A3]/60 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#7D8E95]/50 focus:border-transparent bg-white text-[#3D3D3D]"
          placeholder="例：晚餐、計程車、購物"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
      </div>

      {/* Total */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">總金額 (NT$)</label>
        <input
          className="w-full border border-[#C7B7A3]/60 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#7D8E95]/50 focus:border-transparent bg-white text-[#3D3D3D]"
          type="number"
          inputMode="decimal"
          placeholder="0"
          value={total}
          onChange={e => setTotal(e.target.value)}
          min="0"
          step="1"
        />
      </div>

      {/* Payer */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">付款人</label>
        <div className="flex flex-wrap gap-2">
          {members.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPayerId(m.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                payerId === m.id
                  ? 'bg-[#7D8E95] text-white border-[#7D8E95]'
                  : 'bg-white text-[#3D3D3D] border-[#C7B7A3]/60 hover:border-[#7D8E95]/50'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* Splits */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-semibold text-gray-700">分攤成員</label>
          {totalNum > 0 && checkedEntries.length > 0 && (
            <span className="text-xs text-[#7D8E95] font-medium">
              未輸入者均分：{autoAmtDisplay}
            </span>
          )}
        </div>

        <div className="space-y-2">
          {members.map(m => {
            const entry = entries.find(e => e.memberId === m.id)!
            return (
              <div
                key={m.id}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-colors ${
                  entry.checked ? 'bg-white border-[#7D8E95]/30' : 'bg-[#FDFCF8] border-[#C7B7A3]/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={entry.checked}
                  onChange={() => toggleMember(m.id)}
                  className="w-4 h-4 accent-[#7D8E95] flex-shrink-0"
                />
                <span className="w-12 font-medium text-gray-800 text-sm flex-shrink-0">{m.name}</span>
                {entry.checked && (
                  <div className="flex-1 flex items-center gap-1">
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder={autoAmt > 0 ? (Math.round(autoAmt * 100) / 100).toFixed(2) : '自動'}
                      value={entry.manualAmount}
                      onChange={e => setManual(m.id, e.target.value)}
                      className="flex-1 border border-[#C7B7A3]/50 rounded-lg px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-1 focus:ring-[#7D8E95]/40 bg-white text-[#3D3D3D]"
                      min="0"
                      step="1"
                    />
                    {entry.manualAmount !== '' && (
                      <button
                        type="button"
                        onClick={() => clearManual(m.id)}
                        className="text-gray-400 hover:text-gray-600 text-xs px-1"
                        title="清除，改用自動均分"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {error && (
        <p className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded-xl py-2 px-3">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-[#7D8E95] hover:bg-[#6b7b82] active:bg-[#5d6c72] text-white font-semibold py-3.5 rounded-xl text-base transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? '儲存中...' : isEdit ? '儲存修改' : '新增帳目'}
      </button>

      {isEdit && (
        <button
          type="button"
          onClick={handleDelete}
          className="w-full text-red-500 hover:text-red-600 border border-red-200 hover:border-red-300 font-medium py-3 rounded-xl text-sm transition-colors"
        >
          刪除這筆帳目
        </button>
      )}
    </form>
  )
}
