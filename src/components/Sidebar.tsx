'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Receipt,
  History,
  Building2,
  Package,
  LogOut,
  Menu,
  X,
  Bell,
} from 'lucide-react'
import { dummyResident } from '@/lib/dummy-data'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tagihan', label: 'Tagihan', icon: Receipt },
  { href: '/riwayat', label: 'Riwayat', icon: History },
  { href: '/info-apartemen', label: 'Info Apartemen', icon: Building2 },
  { href: '/paket', label: 'Paket', icon: Package },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const resident = dummyResident

  const handleLogout = () => {
    document.cookie = 'spendly_demo=; path=/; max-age=0'
    localStorage.removeItem('spendly_demo')
    localStorage.removeItem('spendly_user')
    router.push('/login')
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-brown-300 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider text-primary-700">VELOURA</h1>
            <p className="text-[10px] tracking-[0.2em] text-gray-400 uppercase">Residence</p>
          </div>
        </div>
      </div>

      {/* App badge & Switch to Admin */}
      <div className="px-5 mb-5 space-y-2">
        <div className="flex items-center justify-between bg-cream-100 p-2.5 rounded-2xl border border-cream-300/60">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold text-xs shadow-sm">S</span>
            <span className="font-semibold text-xs text-gray-800">Spendly Penghuni</span>
          </div>
        </div>
        <Link
          href="/admin"
          className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100/70 border border-amber-200/60 text-xs font-semibold text-amber-900 transition-colors"
        >
          <span>Buka Portal Admin</span>
          <span className="text-[10px] bg-amber-200/80 px-1.5 py-0.5 rounded text-amber-900">Admin →</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="px-4 flex-1">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={isActive(item.href) ? 'sidebar-link-active' : 'sidebar-link'}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Apartment photo card in sidebar */}
      <div className="px-5 mb-4">
        <div className="relative h-32 rounded-2xl overflow-hidden shadow-sm border border-cream-300/80 group">
          <Image
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80"
            alt="Veloura Residence Building"
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-3">
            <span className="text-white text-[11px] font-bold tracking-wide">
              Veloura Tower A
            </span>
            <span className="text-stone-300 text-[10px]">
              Kawasan Sudirman, Jakarta
            </span>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 mx-4 mb-4 bg-cream-100 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-brown-300 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {resident.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-800 truncate">{resident.name}</p>
            <p className="text-xs text-gray-500">Unit {resident.unit_number}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-shrink-0 bg-white border-r border-cream-300/50 h-screen sticky top-0 overflow-y-auto hide-scrollbar">
        <div className="w-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile header bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-cream-300/50 px-4 py-3 flex items-center justify-between">
        <button onClick={() => setMobileOpen(true)} className="p-2 hover:bg-cream-100 rounded-xl">
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold text-xs">S</span>
          <span className="font-semibold text-sm">Spendly</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-cream-100 rounded-xl relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-brown-300 rounded-full flex items-center justify-center text-white font-bold text-xs">
            O
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-[280px] bg-white shadow-2xl overflow-y-auto"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-2 hover:bg-cream-100 rounded-xl"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
