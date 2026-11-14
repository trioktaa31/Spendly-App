'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import {
  Receipt,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
  Send,
  AlertCircle,
  Bell,
  X,
} from 'lucide-react'
import {
  dummyRevenue6Months,
  dummyVerificationList,
} from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function AdminDashboardPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [showAlertBanner, setShowAlertBanner] = useState(true)

  const handleBroadcastReminder = () => {
    setToastMessage('Surat tagihan dan pesan WhatsApp peringatan berhasil dikirim serentak ke 42 unit yang belum bayar.')
    setTimeout(() => setToastMessage(null), 4000)
  }

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Pengelola</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Laporan penerimaan iuran dan status pembayaran unit bulan November 2026
          </p>
        </div>

        <button
          onClick={handleBroadcastReminder}
          className="flex items-center gap-2 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
        >
          <AlertTriangle className="w-3.5 h-3.5" /> Kirim Tagihan Serentak (42 Unit)
        </button>
      </div>

      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-3 shadow-sm"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </motion.div>
      )}

      {/* WARNING ALERT BANNER UNTUK UNIT YANG BELUM BAYAR & MENUNGGAK */}
      <AnimatePresence>
        {showAlertBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-transparent border border-red-300/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center flex-shrink-0 font-bold">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-red-900">Peringatan Jatuh Tempo Tagihan</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-800">
                    Batas: 20 November 2026
                  </span>
                </div>
                <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                  Terdapat <strong>42 unit belum bayar</strong> dengan total tagihan mencapai{' '}
                  <strong className="text-red-700">Rp 113.650.000</strong>. Sebanyak 3 unit
                  di antaranya telah menunggak lebih dari 2 bulan.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <Link
                href="/admin/unit"
                className="flex-1 md:flex-none px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl text-center transition-colors whitespace-nowrap shadow-sm"
              >
                Lihat Daftar Penunggak
              </Link>
              <button
                onClick={() => setShowAlertBanner(false)}
                className="p-2 hover:bg-black/5 rounded-xl text-gray-400"
                title="Tutup Peringatan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tagihan Terbit */}
        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Tagihan diterbitkan</span>
          <p className="text-xl font-bold text-gray-900">Rp 412.350.000</p>
          <p className="text-xs text-gray-400 mt-2">Total 150 unit hunian</p>
        </div>

        {/* Card 2: Sudah Dibayar */}
        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Sudah lunas</span>
          <p className="text-xl font-bold text-emerald-700">Rp 298.700.000</p>
          <p className="text-xs text-emerald-600 font-medium mt-2">108 unit (72% terkumpul)</p>
        </div>

        {/* Card 3: Menunggu Verifikasi */}
        <div className="bg-white p-5 rounded-2xl border border-amber-300/60 bg-amber-50/20 shadow-sm">
          <span className="text-xs font-semibold text-amber-800 block mb-1">
            Menunggu konfirmasi
          </span>
          <p className="text-xl font-bold text-amber-900">14 transaksi</p>
          <p className="text-xs text-amber-700 font-medium mt-2">Perlu diverifikasi hari ini</p>
        </div>

        {/* Card 4: Tunggakan */}
        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/20 shadow-sm">
          <span className="text-xs font-semibold text-red-800 block mb-1">Total tunggakan</span>
          <p className="text-xl font-bold text-red-700">Rp 113.650.000</p>
          <p className="text-xs text-red-600 font-medium mt-2">42 unit belum melunasi</p>
        </div>
      </div>

      {/* Middle Row: Revenue Chart & Action Needed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pemasukan 6 Bulan Terakhir Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Pemasukan 6 bulan terakhir (juta Rupiah)
              </h3>
              <p className="text-xs text-gray-400">Akumulasi iuran IPL, listrik, air, dan parkir</p>
            </div>
            <span className="text-xs font-bold text-[#8B6914] bg-cream-100 px-3 py-1 rounded-full">
              Rata-rata 279 juta per bulan
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dummyRevenue6Months} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE1" vertical={false} />
                <XAxis dataKey="month" stroke="#A89B87" fontSize={11} tickLine={false} />
                <YAxis stroke="#A89B87" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(val: any) => [`Rp ${val} Juta`, 'Pemasukan']}
                  contentStyle={{
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    borderColor: '#E8DFC8',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#8B6914" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Perlu Tindakan Segera dengan Lampu Indikator Kelap-Kelip (Sign Interaktif) */}
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-gray-900">Tindakan prioritas</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200">
                  3 Perlu Respon
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[10px] font-bold text-red-600 border border-red-200/80 shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span>Sign Aktif</span>
              </div>
            </div>

            <div className="space-y-3.5">
              {/* Item 1 - Kuning / Amber */}
              <div className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 hover:border-amber-400 hover:bg-amber-50 hover:shadow-sm hover:scale-[1.01] transition-all duration-200">
                <div className="flex items-center gap-3">
                  {/* Lampu Kelap-Kelip Amber */}
                  <div className="relative flex h-3 w-3 flex-shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 shadow-sm shadow-amber-500/50"></span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 group-hover:text-amber-950 transition-colors">
                      14 pembayaran baru
                    </p>
                    <p className="text-[11px] text-gray-500">Menunggu konfirmasi admin</p>
                  </div>
                </div>
                <Link
                  href="/admin/verifikasi"
                  className="px-3 py-1.5 bg-[#8B6914] text-white text-xs font-semibold rounded-xl hover:bg-[#A88642] transition-all shadow-xs active:scale-95"
                >
                  Cek
                </Link>
              </div>

              {/* Item 2 - Merah / Red Urgent */}
              <div className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-red-50/70 border border-red-200/70 hover:border-red-400 hover:bg-red-50 hover:shadow-sm hover:scale-[1.01] transition-all duration-200">
                <div className="flex items-center gap-3">
                  {/* Lampu Kelap-Kelip Merah */}
                  <div className="relative flex h-3 w-3 flex-shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-80"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 shadow-sm shadow-red-500/50"></span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 group-hover:text-red-950 transition-colors">
                      42 unit belum bayar
                    </p>
                    <p className="text-[11px] text-gray-500">Mendekati jatuh tempo</p>
                  </div>
                </div>
                <Link
                  href="/admin/unit"
                  className="px-3 py-1.5 bg-white border border-red-200 text-red-700 text-xs font-semibold rounded-xl hover:bg-red-50 transition-all shadow-xs active:scale-95"
                >
                  Buka
                </Link>
              </div>

              {/* Item 3 - Biru / Blue Info */}
              <div className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/70 hover:border-blue-400 hover:bg-blue-50 hover:shadow-sm hover:scale-[1.01] transition-all duration-200">
                <div className="flex items-center gap-3">
                  {/* Lampu Kelap-Kelip Biru */}
                  <div className="relative flex h-3 w-3 flex-shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500 shadow-sm shadow-blue-500/50"></span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 group-hover:text-blue-950 transition-colors">
                      2 draf pengumuman
                    </p>
                    <p className="text-[11px] text-gray-500">Siap untuk diterbitkan</p>
                  </div>
                </div>
                <Link
                  href="/admin/pengumuman"
                  className="px-3 py-1.5 bg-white border border-blue-200 text-blue-700 text-xs font-semibold rounded-xl hover:bg-blue-50 transition-all shadow-xs active:scale-95"
                >
                  Edit
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-cream-200 mt-4 flex items-center justify-between text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Sinkronisasi server bank aktif
            </span>
            <span className="font-mono text-[10px] text-gray-400">Live VA</span>
          </div>
        </div>
      </div>

      {/* Bottom: Transaksi Terbaru */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Transaksi pembayaran masuk</h3>
            <p className="text-xs text-gray-400">Daftar transfer Virtual Account terbaru dari penghuni</p>
          </div>
          <Link
            href="/admin/verifikasi"
            className="text-xs text-[#8B6914] hover:underline font-semibold"
          >
            Lihat semua data →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3">Unit Hunian</th>
                <th className="pb-3">Nama Pemilik</th>
                <th className="pb-3">Rincian Iuran</th>
                <th className="pb-3">Nominal Masuk</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {dummyVerificationList.slice(0, 4).map((tx) => (
                <tr key={tx.id} className="hover:bg-cream-50/60 transition-colors">
                  <td className="py-3 font-bold text-gray-900">{tx.unit}</td>
                  <td className="py-3 text-gray-700 font-medium">{tx.owner}</td>
                  <td className="py-3 text-gray-500">IPL, Air, Listrik</td>
                  <td className="py-3 font-semibold text-gray-900">{formatRupiah(tx.amount)}</td>
                  <td className="py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        tx.status === 'terverifikasi'
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.status === 'menunggu'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {tx.status === 'terverifikasi'
                        ? 'Lunas'
                        : tx.status === 'menunggu'
                        ? 'Menunggu'
                        : 'Gagal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
