import type { Metadata, Viewport } from 'next'
import './globals.css'
import BottomNav from '@/components/BottomNav'

export const metadata: Metadata = {
  title: '麻辣勾餓團台中看阿南',
  description: '朋友間的分帳工具',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className="bg-[#FDFCF8] min-h-screen antialiased text-[#3D3D3D]">
        <div className="max-w-lg mx-auto min-h-screen flex flex-col">
          <main className="flex-1 pb-20">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  )
}
