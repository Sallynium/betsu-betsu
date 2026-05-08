'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Member } from '@/lib/types'

export default function MembersBar({ initial }: { initial: Member[] }) {
  const [members, setMembers] = useState<Member[]>(initial)
  const [editing, setEditing] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase
      .channel('members-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'members' },
        async () => {
          const { data } = await supabase.from('members').select('*').order('id')
          if (data) setMembers(data)
        }
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase])

  useEffect(() => {
    if (editing !== null) inputRef.current?.focus()
  }, [editing])

  async function saveName(id: number) {
    const trimmed = draft.trim()
    if (trimmed) {
      await supabase.from('members').update({ name: trimmed }).eq('id', id)
    }
    setEditing(null)
  }

  return (
    <div className="bg-white border-b border-gray-100 px-3 py-2.5">
      <p className="text-xs text-gray-400 mb-1.5 px-1">點名稱可以改名</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {members.map(m => (
          <div key={m.id} className="flex-shrink-0">
            {editing === m.id ? (
              <input
                ref={inputRef}
                className="w-14 h-9 text-center border-2 border-indigo-400 rounded-xl text-sm font-semibold focus:outline-none bg-indigo-50"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onBlur={() => saveName(m.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter') saveName(m.id)
                  if (e.key === 'Escape') setEditing(null)
                }}
                maxLength={6}
              />
            ) : (
              <button
                className="w-14 h-9 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-sm font-semibold truncate transition-colors"
                onClick={() => { setEditing(m.id); setDraft(m.name) }}
              >
                {m.name}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
