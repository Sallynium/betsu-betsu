'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Member } from '@/lib/types'

export default function MembersBar({ initial }: { initial: Member[] }) {
  const [members, setMembers] = useState<Member[]>(initial)
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel('members-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, async () => {
        const { data } = await supabase.from('members').select('*').order('id')
        if (data) setMembers(data)
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase])

  return (
    <div className="bg-[#FDFCF8] border-b border-[#C7B7A3]/40 px-3 py-2.5">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {members.map(m => (
          <div
            key={m.id}
            className="flex-shrink-0 px-3 py-1.5 bg-[#E5D3B3]/60 text-[#3D3D3D] rounded-xl text-sm font-semibold"
          >
            {m.name}
          </div>
        ))}
      </div>
    </div>
  )
}
