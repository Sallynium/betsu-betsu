import { createClient } from '@/lib/supabase/server'
import type { BillWithSplits } from '@/lib/types'
import SettlementView from '@/components/SettlementView'

export const dynamic = 'force-dynamic'

export default async function SettlementPage() {
  const supabase = await createClient()

  const [{ data: members }, { data: bills }] = await Promise.all([
    supabase.from('members').select('*').order('id'),
    supabase
      .from('bills')
      .select('*, splits:bill_splits(*)')
      .order('created_at', { ascending: false }),
  ])

  return (
    <div>
      <header className="bg-indigo-600 text-white px-4 pt-12 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">結算</h1>
        <p className="text-indigo-300 text-sm mt-0.5">累積所有帳目的結果</p>
      </header>
      <SettlementView
        initialBills={(bills ?? []) as BillWithSplits[]}
        members={members ?? []}
      />
    </div>
  )
}
