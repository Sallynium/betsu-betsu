import { createClient } from '@/lib/supabase/server'
import type { BillWithSplits } from '@/lib/types'
import MembersBar from '@/components/MembersBar'
import BillList from '@/components/BillList'

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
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
      <header className="bg-[#7D8E95] text-white px-4 pt-12 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">麻辣勾餓團台中看阿南</h1>
        <p className="text-white/60 text-sm mt-0.5">共同帳本</p>
      </header>

      <MembersBar initial={members ?? []} />

      <div className="px-4 pt-4">
        <BillList
          initial={(bills ?? []) as BillWithSplits[]}
          members={members ?? []}
        />
      </div>
    </div>
  )
}
