'use client'
import { Car } from 'lucide-react'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Building2, ChevronRight, Droplets, Zap, Home, Bell, Wallet, MapPin } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { dummyResident, dummyBills, dummyPaymentHistory, dummyAnnouncements } from '@/lib/dummy-data'
import { formatRupiah, formatShortDate } from '@/lib/utils'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

const billIcons: Record<string, { icon: React.ReactNode; color: string }> = {
  ipl: { icon: <Home className="w-5 h-5" />, color: 'text-brown-600 bg-brown-100' },
  air: { icon: <Droplets className="w-5 h-5" />, color: 'text-blue-600 bg-blue-100' },
  listrik: { icon: <Zap className="w-5 h-5" />, color: 'text-amber-600 bg-amber-100' },
}

const categoryDots: Record<string, string> = {
  info: 'bg-blue-500',
  maintenance: 'bg-orange-500',
  urgent: 'bg-red-500',
  event: 'bg-purple-500',
  pembayaran: 'bg-amber-500',
}

const normalizeCategory = (cat: string = '') => {
  const c = cat.toLowerCase()
  if (c.includes('maint')) return 'maintenance'
  if (c.includes('urgent') || c.includes('penting')) return 'urgent'
  if (c.includes('bayar') || c.includes('pembayaran')) return 'pembayaran'
  if (c.includes('kegiatan') || c.includes('event')) return 'event'
  return 'info'
}

const displayDate = (ann: any) => {
  if (ann.date) return ann.date.replace(/^Terbit\s*/i, '')
  if (ann.published_at) {
    try {
      return formatShortDate(ann.published_at)
    } catch {
      return ann.published_at
    }
  }
  return 'Hari Ini'
}

export default function DashboardPage() {
  const [bills, setBills] = useState(dummyBills)
  const [billPeriod, setBillPeriod] = useState('November 2026')
  const [unreadNotifs, setUnreadNotifs] = useState<any[]>([])
  const [announcements, setAnnouncements] = useState<any[]>(dummyAnnouncements)
  const [paymentHistory, setPaymentHistory] = useState<any[]>(dummyPaymentHistory)

  const loadBills = () => {
    const saved = localStorage.getItem('spendly_resident_bills')
    if (saved) {
      try {
        setBills(JSON.parse(saved))
      } catch (e) {}
    }
    const savedPeriod = localStorage.getItem('spendly_resident_bill_period')
    if (savedPeriod) setBillPeriod(savedPeriod)

    const savedNotifs = localStorage.getItem('spendly_resident_notifications')
    if (savedNotifs) {
      try {
        const parsed = JSON.parse(savedNotifs)
        setUnreadNotifs(parsed.filter(() => false)) // banner notifikasi tagihan dinonaktifkan
      } catch (e) {}
    }

    const savedHistory = localStorage.getItem('spendly_payment_history')
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seen = new Set<string>()
          const merged = [...parsed, ...dummyPaymentHistory].filter((item: any) => {
            const key = item.id || `${item.bill_type}-${item.paid_at}-${item.amount}`
            if (seen.has(key)) return false
            seen.add(key)
            return true
          })
          setPaymentHistory(merged)
        }
      } catch (e) {}
    }
  }

  const dismissBillNotif = (id: string) => {
    try {
      const savedNotifs = localStorage.getItem('spendly_resident_notifications')
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs)
        const updated = parsed.map((n: any) => (n.id === id ? { ...n, read: true } : n))
        localStorage.setItem('spendly_resident_notifications', JSON.stringify(updated))
        setUnreadNotifs(updated.filter((n: any) => !n.read))
        window.dispatchEvent(new Event('storage'))
      }
    } catch {}
  }

  const loadAnnouncements = () => {
    const saved = localStorage.getItem('spendly_announcements')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Ambil hanya yang sudah berstatus 'terbit' (atau tanpa status jika format dummy)
        const published = parsed.filter((a: any) => a.status === 'terbit' || !a.status)
        if (published.length > 0) {
          setAnnouncements(published)
          return
        }
      } catch (e) {}
    }
    setAnnouncements(dummyAnnouncements)
  }

  useEffect(() => {
    loadBills()
    loadAnnouncements()

    window.addEventListener('storage', loadBills)
    window.addEventListener('focus', loadBills)
    window.addEventListener('storage', loadAnnouncements)
    window.addEventListener('focus', loadAnnouncements)

    return () => {
      window.removeEventListener('storage', loadBills)
      window.removeEventListener('focus', loadBills)
      window.removeEventListener('storage', loadAnnouncements)
      window.removeEventListener('focus', loadAnnouncements)
    }
  }, [])

  const unpaidBills = bills.filter((b) => b.status === 'unpaid')
  const totalTagihan = unpaidBills.reduce((sum, b) => sum + b.amount, 0)
  const recentPayments = [...paymentHistory]
    .filter((p) => p.status === 'paid' || p.status === 'success')
    .sort((a: any, b: any) => new Date(b.paid_at).getTime() - new Date(a.paid_at).getTime())
    .slice(0, 3)
  const recentAnnouncements = announcements.slice(0, 3)

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Notifikasi Tagihan Baru dari Admin */}
      {unreadNotifs.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8B6914] text-white flex items-center justify-center flex-shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-900">{unreadNotifs[0].title}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white">Baru</span>
              </div>
              <p className="text-xs text-gray-700 mt-0.5">{unreadNotifs[0].message}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              href="/tagihan"
              onClick={() => dismissBillNotif(unreadNotifs[0].id)}
              className="px-3.5 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl text-xs font-bold transition-colors"
            >
              Lihat &amp; Bayar
            </Link>
            <button
              onClick={() => dismissBillNotif(unreadNotifs[0].id)}
              className="px-3 py-2 bg-white border border-amber-300 text-gray-700 hover:bg-amber-100 rounded-xl text-xs font-semibold transition-colors"
            >
              Tandai Dibaca
            </button>
          </div>
        </div>
      )}

      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Total Tagihan Card - dengan Foto Apartemen Visual */}
        <motion.div
          variants={item}
          className="lg:col-span-3 rounded-3xl bg-gradient-to-r from-[#201910] via-[#332717] to-[#1E170F] text-white relative overflow-hidden shadow-xl min-h-[220px] flex flex-col justify-between"
        >
          {/* Foto Gedung Apartemen di sisi kanan persis seperti inspirasi desain */}
          <div className="absolute right-0 top-0 bottom-0 w-full sm:w-1/2 overflow-hidden pointer-events-none opacity-40 sm:opacity-85">
            <Image
              src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80"
              alt="Veloura Residence Apartment"
              fill
              className="object-cover object-center"
              priority
            />
            {/* Gradient mask to blend nicely with dark background */}
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#201910] via-[#201910]/70 to-transparent" />
          </div>

          <div className="relative z-10 p-6 md:p-8 max-w-md">
            <div className="flex items-center gap-2 text-cream-300 text-xs font-medium mb-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Total tagihan {billPeriod}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight text-white drop-shadow-sm">
              {formatRupiah(totalTagihan)}
            </h2>
            <p className="text-stone-300 text-xs md:text-sm mb-6">
              Jatuh tempo 20 November 2026 - {unpaidBills.length} tagihan belum dibayar
            </p>
            <Link
              href="/tagihan"
              className="inline-flex items-center gap-2 bg-[#C4A265] hover:bg-[#D4B87A] text-[#251C06] font-bold px-5 py-2.5 rounded-xl transition-all shadow-md text-sm active:scale-95"
            >
              Bayar Sekarang
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>

        {/* Informasi Unit Card */}
        <motion.div variants={item} className="lg:col-span-2 glass-card p-6 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle architectural background */}
          <div className="absolute right-[-20px] bottom-[-20px] w-48 h-48 opacity-[0.07] pointer-events-none">
            <Building2 className="w-full h-full text-[#8B6914]" />
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">Informasi unit</h3>
                <p className="text-[11px] text-gray-500">Veloura Residence - Tower A</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-cream-200/80">
                <span className="text-gray-500">Pemilik</span>
                <span className="font-semibold text-gray-800">{dummyResident.owner_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cream-200/80">
                <span className="text-gray-500">Unit</span>
                <span className="font-semibold text-gray-800">
                  {dummyResident.unit_number} - {dummyResident.tower}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cream-200/80">
                <span className="text-gray-500">Tipe</span>
                <span className="font-semibold text-gray-800">{dummyResident.unit_type}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Pengelola</span>
                <span className="font-semibold text-gray-800">{dummyResident.management_company}</span>
              </div>
            </div>
          </div>

          {/* Mini Photo Preview of Apartment Unit */}
          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center gap-3">
            <div className="relative w-14 h-12 rounded-lg overflow-hidden flex-shrink-0 shadow-sm border border-cream-300">
              <Image
                src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=300&q=80"
                alt="Interior Unit"
                fill
                className="object-cover"
              />
            </div>
            <div className="text-[11px] leading-tight text-gray-600">
              <span className="font-semibold text-gray-900 block">Unit Siap Huni</span>
              Lantai 12, City View Hadap Timur
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bill Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {bills
          .filter((b) => ['ipl', 'air', 'listrik', 'parkir'].includes(b.bill_type))
          .map((bill) => {
            const iconInfo =
              billIcons[bill.bill_type] ||
              ((bill.bill_type as string) === 'parkir'
                ? { icon: <Car className="w-5 h-5 text-purple-600" />, color: 'bg-purple-100' }
                : billIcons.ipl)
            return (
              <motion.div key={bill.id} variants={item}>
                <Link href="/tagihan" className="block">
                  <div className="bill-card group">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center ${iconInfo.color} shadow-sm`}
                        >
                          {iconInfo.icon}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-500">{bill.label}</p>
                          <p className="text-lg font-bold text-gray-900 mt-0.5">
                            {formatRupiah(bill.amount)}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">{bill.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={bill.status === 'unpaid' || (bill.status as string) === 'pending' ? 'badge-unpaid' : 'badge-paid'}>
                          {bill.status === 'unpaid' ? 'Belum dibayar' : (bill.status as string) === 'pending' ? 'Menunggu verifikasi' : 'Lunas'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Pengumuman Terbaru */}
        <motion.div variants={item} className="lg:col-span-3 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-brown-800 text-lg">Pengumuman terbaru</h3>
            </div>
            <Link
              href="/info-apartemen"
              className="text-sm text-primary-500 hover:text-primary-600 font-medium transition-colors"
            >
              Lihat semua →
            </Link>
          </div>
          <div className="space-y-3">
            {recentAnnouncements.map((announcement) => (
              <Link
                key={announcement.id}
                href="/info-apartemen"
                className="flex items-start gap-3 p-3 rounded-2xl hover:bg-cream-100 transition-colors group cursor-pointer"
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    categoryDots[normalizeCategory(announcement.category)] || 'bg-gray-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm group-hover:text-[#8B6914] transition-colors">{announcement.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                    {announcement.content || announcement.description}
                  </p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                  {displayDate(announcement)}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Pembayaran Terakhir */}
        <motion.div variants={item} className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-brown-800 text-lg">Pembayaran terakhir</h3>
            </div>
            <Link
              href="/riwayat"
              className="text-sm text-primary-500 hover:text-primary-600 font-medium transition-colors"
            >
              Lihat semua →
            </Link>
          </div>
          <div className="space-y-3">
            {recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-cream-100 transition-colors"
              >
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{payment.period_label}</p>
                  <p className="text-xs text-gray-500">{formatRupiah(payment.amount)}</p>
                </div>
                <span className="badge-paid">Lunas</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
