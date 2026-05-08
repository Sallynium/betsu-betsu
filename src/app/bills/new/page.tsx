import { createClient } from '@/lib/supabase/server'
import BillForm from '@/components/BillForm'
import Link from 'next/link'

export default async function NewBillPage() {
  const supabase = await createClient()
  const { data: members } = await supabase.from('members').select('*').order('id')

  return (
    <div>
      <header className="bg-indigo-600 text-white px-4 pt-12 pb-5 flex items-center gap-3">
        <Link href="/" className="text-indigo-200 hover:text-white text-2xl leading-none">‹</Link>
        <h1 className="text-xl font-bold">新增帳目</h1>
      </header>
      <BillForm members={members ?? []} />
    </div>
  )
}
