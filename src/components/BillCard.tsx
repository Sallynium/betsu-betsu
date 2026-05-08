import Link from 'next/link'
import type { BillWithSplits, Member } from '@/lib/types'

interface Props {
  bill: BillWithSplits
  members: Member[]
}

function fmt(n: number) {
  return n % 1 === 0 ? n.toLocaleString() : n.toFixed(2)
}

export default function BillCard({ bill, members }: Props) {
  const payer = members.find(m => m.id === bill.payer_id)
  const getName = (id: number) => members.find(m => m.id === id)?.name ?? String(id)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#C7B7A3]/30 p-4 mb-3">
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[#3D3D3D] truncate">{bill.title}</p>
          <p className="text-xs text-[#C7B7A3] mt-0.5">付款：{payer?.name}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-lg font-bold text-[#7D8E95]">
            ${fmt(bill.total)}
          </span>
          <Link
            href={`/bills/${bill.id}/edit`}
            className="text-xs text-[#C7B7A3] hover:text-[#7D8E95] border border-[#C7B7A3]/40 rounded-lg px-2 py-1 transition-colors"
          >
            編輯
          </Link>
        </div>
      </div>

      {bill.splits.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {bill.splits.map(s => (
            <span
              key={s.id}
              className="bg-[#E5D3B3]/30 border border-[#C7B7A3]/30 rounded-full text-xs px-2.5 py-1 text-[#3D3D3D]"
            >
              {getName(s.member_id)} ${fmt(s.amount)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
