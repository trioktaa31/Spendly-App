'use client'

import { motion } from 'framer-motion'
import { Building2, ChevronRight, Droplets, Zap, Home, Bell, Wallet } from 'lucide-react'
import Link from 'next/link'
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
}

export default function DashboardPage() {
  const unpaidBills = dummyBills.filter((b) => b.status === 'unpaid')
  const totalTagihan = unpaidBills.reduce((sum, b) => sum + b.amount, 0)
  const recentPayments = dummyPaymentHistory.filter((p) => p.status === 'paid' || p.status === 'success').slice(0, 3)
  const recentAnnouncements = dummyAnnouncements.slice(0, 3)

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Top Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Total Tagihan Card */}
        <motion.div
          variants={item}
          className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-brown-800 to-brown-600 p-6 md:p-8 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10">
            <p className="text-cream-200 text-sm mb-1">Total tagihan November 2026</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">
              {formatRupiah(totalTagihan)}
            </h2>
            <p className="text-cream-300 text-sm mb-6">
              Jatuh tempo 20 November 2026 · {unpaidBills.length} tagihan belum dibayar
            </p>
            <Link
              href="/tagihan"
              className="inline-flex items-center gap-2 bg-cream-100 text-brown-800 font-semibold px-5 py-2.5 rounded-xl hover:bg-cream-200 transition-colors text-sm"
            >
              Bayar Sekarang
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>

        {/* Informasi Unit Card */}
        <motion.div variants={item} className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-brown-800 text-lg">Informasi unit</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-brown-400">Pemilik</span>
              <span className="font-medium text-brown-700">{dummyResident.owner_name}</span>
            </div>
            <div className="border-t border-cream-200" />
            <div className="flex justify-between">
              <span className="text-brown-400">Unit</span>
              <span className="font-medium text-brown-700">
                {dummyResident.tower} - {dummyResident.unit_number}
              </span>
            </div>
            <div className="border-t border-cream-200" />
            <div className="flex justify-between">
              <span className="text-brown-400">Tipe</span>
              <span className="font-medium text-brown-700">{dummyResident.unit_type}</span>
            </div>
            <div className="border-t border-cream-200" />
            <div className="flex justify-between">
              <span className="text-brown-400">Pengelola</span>
              <span className="font-medium text-brown-700">{dummyResident.management_company}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bill Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {dummyBills
          .filter((b) => ['ipl', 'air', 'listrik'].includes(b.bill_type))
          .map((bill) => {
            const iconInfo = billIcons[bill.bill_type] || billIcons.ipl
            return (
              <motion.div key={bill.id} variants={item}>
                <Link href="/tagihan" className="block">
                  <div className="bill-card group">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconInfo.color}`}
                        >
                          {iconInfo.icon}
                        </div>
                        <div>
                          <p className="text-sm text-brown-400">{bill.label}</p>
                          <p className="text-lg font-bold text-brown-800">
                            {formatRupiah(bill.amount)}
                          </p>
                          <p className="text-xs text-brown-400 mt-0.5">{bill.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={bill.status === 'unpaid' ? 'badge-unpaid' : 'badge-paid'}>
                          {bill.status === 'unpaid' ? 'Belum dibayar' : 'Lunas'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-brown-300 group-hover:text-primary-500 transition-colors" />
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
          <div className="space-y-4">
            {recentAnnouncements.map((announcement) => (
              <div
                key={announcement.id}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-cream-100 transition-colors"
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    categoryDots[announcement.category] || 'bg-gray-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-brown-800 text-sm">{announcement.title}</p>
                  <p className="text-xs text-brown-400 mt-0.5 line-clamp-1">
                    {announcement.description}
                  </p>
                </div>
                <span className="text-xs text-brown-300 whitespace-nowrap flex-shrink-0">
                  {formatShortDate(announcement.published_at)}
                </span>
              </div>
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
                className="flex items-center justify-between p-3 rounded-xl hover:bg-cream-100 transition-colors"
              >
                <div>
                  <p className="font-medium text-brown-800 text-sm">{payment.period_label}</p>
                  <p className="text-sm text-brown-500">{formatRupiah(payment.amount)}</p>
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
