import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import IntroSplash from '@/components/IntroSplash'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Spendly - Manajemen Apartemen',
  description: 'Kelola tagihan apartemenmu dengan mudah',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <IntroSplash>{children}</IntroSplash>
      </body>
    </html>
  )
}
