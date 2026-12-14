'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Building,
  Package,
  Receipt,
  CheckSquare,
  Bell,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  ArrowLeftRight,
  UserCheck,
  MessageSquareWarning,
} from 'lucide-react'
import { dummyVerificationList } from '@/lib/dummy-admin-data'

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/unit', label: 'Data Unit', icon: Building },
  { href: '/admin/tagihan', label: 'Kelola Tagihan', icon: Receipt },
  { href: '/admin/verifikasi', label: 'Verifikasi', icon: CheckSquare, badge: '14' },
  { href: '/admin/paket', label: 'Kelola Paket', icon: Package },
  { href: '/admin/pengaduan', label: 'Pengaduan', icon: MessageSquareWarning, badge: '2' },
  { href: '/admin/pengumuman', label: 'Pengumuman', icon: Bell },
  { href: '/admin/laporan', label: 'Laporan', icon: BarChart3 },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const defaultPendingOrFailed = dummyVerificationList.filter(
    (v) => v.status === 'menunggu' && !(v as any).awaitingPayment
  ).length
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paymentCount, setPaymentCount] = useState(defaultPendingOrFailed)
  const [complaintCount, setComplaintCount] = useState(2)

  useEffect(() => {
    const syncBadges = () => {
      const savedList = localStorage.getItem('spendly_verification_list')
      if (savedList) {
        try {
          const parsed = JSON.parse(savedList)
          const count = parsed.filter(
            (v: any) => v.status === 'menunggu' && !v.awaitingPayment
          ).length
          setPaymentCount(count)
        } catch {
          setPaymentCount(defaultPendingOrFailed)
        }
      } else {
        const pCount = localStorage.getItem('spendly_payment_count')
        if (pCount !== null) setPaymentCount(Number(pCount) || 0)
      }

      const cCount = localStorage.getItem('spendly_complaint_count')
      if (cCount !== null) setComplaintCount(Number(cCount) || 0)
    }
    syncBadges()
    window.addEventListener('storage', syncBadges)
    window.addEventListener('focus', syncBadges)
    return () => {
      window.removeEventListener('storage', syncBadges)
      window.removeEventListener('focus', syncBadges)
    }
  }, [])

  const handleLogout = () => {
    document.cookie = 'spendly_demo=; path=/; max-age=0'
    localStorage.removeItem('spendly_demo')
    localStorage.removeItem('spendly_user')
    router.push('/login')
  }

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header / Brand */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#8B6914] to-[#C4A265] text-white rounded-xl flex items-center justify-center font-bold shadow-md shadow-amber-900/10">
            S
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-gray-900 tracking-tight">Spendly</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C4A265]/20 text-[#8B6914] border border-[#C4A265]/40">
                Admin
              </span>
            </div>
            <p className="text-[11px] text-gray-400">Pengelola Veloura</p>
          </div>
        </div>
      </div>

      {/* Switch to Resident Portal button */}
      <div className="px-5 mb-5">
        <Link
          href="/"
          className="flex items-center justify-between p-3 rounded-2xl bg-cream-100 hover:bg-cream-200/80 border border-cream-300 text-xs font-semibold text-gray-700 transition-all group"
        >
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#8B6914] group-hover:rotate-180 transition-transform duration-300" />
            <span>Portal Penghuni</span>
          </div>
          <span className="text-[10px] text-gray-400">Mode User →</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="px-4 flex-1">
        <ul className="space-y-1.5">
          {adminNavItems.map((item) => {
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#8B6914] to-[#A88642] text-white shadow-md shadow-amber-900/15'
                      : 'text-gray-600 hover:bg-cream-100 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {(() => {
                    const liveBadge =
                      item.href === '/admin/verifikasi'
                        ? paymentCount > 0 ? String(paymentCount) : null
                        : item.href === '/admin/pengaduan'
                        ? complaintCount > 0 ? String(complaintCount) : null
                        : item.badge || null
                    if (!liveBadge) return null
                    return (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-white text-[#8B6914]'
                            : 'bg-red-500 text-white'
                        }`}
                      >
                        {liveBadge}
                      </span>
                    )
                  })()}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Admin User info & logout */}
      <div className="p-4 mx-4 mb-4 bg-cream-100/80 rounded-2xl border border-cream-300/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#8B6914] text-white font-bold flex items-center justify-center text-xs shadow-sm">
            A
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-xs text-gray-900">Admin</p>
            <p className="text-[11px] text-gray-500">Pengelola Gedung</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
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
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-shrink-0 bg-white border-r border-cream-300/70 h-screen sticky top-0 overflow-y-auto hide-scrollbar">
        <div className="w-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-cream-300 px-4 py-3 flex items-center justify-between">
        <button onClick={() => setMobileOpen(true)} className="p-2 hover:bg-cream-100 rounded-xl">
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 bg-[#8B6914] text-white rounded-lg flex items-center justify-center font-bold text-xs">
            S
          </span>
          <span className="font-bold text-sm text-gray-900">Spendly Admin</span>
        </div>
        <Link
          href="/"
          className="text-xs px-2.5 py-1 rounded-lg bg-cream-100 border border-cream-300 font-medium text-gray-700"
        >
          Penghuni
        </Link>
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
