'use client'

import { Bell } from 'lucide-react'
import { dummyResident } from '@/lib/dummy-data'

export default function Header() {
  const resident = dummyResident

  return (
    <header className="hidden lg:flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Halo, {resident.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Selamat datang di Spendly, kelola tagihan apartemenmu dengan mudah.
        </p>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-3 bg-white rounded-xl border border-cream-300/50 hover:bg-cream-100 transition-all shadow-sm">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
        </button>
        <div className="w-11 h-11 bg-gradient-to-br from-primary-500 to-brown-300 rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-primary-500/20 cursor-pointer">
          {resident.name.charAt(0)}
        </div>
      </div>
    </header>
  )
}
