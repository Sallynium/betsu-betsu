'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: '帳目', icon: '🏠' },
  { href: '/bills/new', label: '新增', icon: '➕' },
  { href: '/settlement', label: '結算', icon: '💰' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#C7B7A3]/30">
      <div className="max-w-lg mx-auto flex justify-around">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center py-2 px-6 text-xs gap-0.5 transition-colors ${
                active ? 'text-[#7D8E95]' : 'text-[#C7B7A3] hover:text-[#7D8E95]'
              }`}
            >
              <span className="text-xl leading-none">{icon}</span>
              <span className="font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
