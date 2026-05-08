import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import BillForm from '@/components/BillForm'
import type { BillWithSplits } from '@/lib/types'
import Link from 'next/link'

export default async function EditBillPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: bill }, { data: members }] = await Promise.all([
    supabase.from('bills').select('*, splits:bill_splits(*)').eq('id', id).single(),
    supabase.from('members').select('*').order('id'),
  ])

  if (!bill) notFound()

  return (
    <div>
      <header className="bg-indigo-600 text-white px-4 pt-12 pb-5 flex items-center gap-3">
        <Link href="/" className="text-indigo-200 hover:text-white text-2xl leading-none">‹</Link>
        <h1 className="text-xl font-bold">編輯帳目</h1>
      </header>
      <BillForm members={members ?? []} bill={bill as BillWithSplits} />
    </div>
  )
}
