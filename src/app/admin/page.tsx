'use client'

import { motion } from 'framer-motion'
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
  Filter,
} from 'lucide-react'
import {
  dummyRevenue6Months,
  dummyVerificationList,
} from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function AdminDashboardPage() {
  return (
    <div className="space-y-7 max-w-7xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Admin</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Ringkasan tagihan dan pembayaran bulan November 2026.
        </p>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tagihan Terbit */}
        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Tagihan terbit</span>
          <p className="text-xl font-bold text-gray-900">Rp 412.350.000</p>
          <p className="text-xs text-gray-400 mt-2">150 unit</p>
        </div>

        {/* Card 2: Sudah Dibayar */}
        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Sudah dibayar</span>
          <p className="text-xl font-bold text-emerald-700">Rp 298.700.000</p>
          <p className="text-xs text-emerald-600 font-medium mt-2">108 unit · 72%</p>
        </div>

        {/* Card 3: Menunggu Verifikasi */}
        <div className="bg-white p-5 rounded-2xl border border-amber-300/60 bg-amber-50/20 shadow-sm">
          <span className="text-xs font-semibold text-amber-800 block mb-1">
            Menunggu verifikasi
          </span>
          <p className="text-xl font-bold text-amber-900">14 transaksi</p>
          <p className="text-xs text-amber-700 font-medium mt-2">Perlu dicek hari ini</p>
        </div>

        {/* Card 4: Tunggakan */}
        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/20 shadow-sm">
          <span className="text-xs font-semibold text-red-800 block mb-1">Tunggakan</span>
          <p className="text-xl font-bold text-red-700">Rp 113.650.000</p>
          <p className="text-xs text-red-600 font-medium mt-2">42 unit</p>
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
              <p className="text-xs text-gray-400">Total akumulasi pembayaran seluruh unit</p>
            </div>
            <span className="text-xs font-bold text-[#8B6914] bg-cream-100 px-3 py-1 rounded-full">
              Rata-rata: 279 jt/bln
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

        {/* Perlu Tindakan */}
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4">Perlu tindakan</h3>
            <div className="space-y-4">
              {/* Item 1 */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-amber-50/60 border border-amber-200/50">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-gray-900">14 pembayaran</p>
                    <p className="text-[11px] text-gray-500">menunggu verifikasi</p>
                  </div>
                </div>
                <Link
                  href="/admin/verifikasi"
                  className="px-3 py-1.5 bg-[#8B6914] text-white text-xs font-semibold rounded-xl hover:bg-[#A88642] transition-colors"
                >
                  Verifikasi
                </Link>
              </div>

              {/* Item 2 */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-red-50/60 border border-red-200/50">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-gray-900">42 unit</p>
                    <p className="text-[11px] text-gray-500">menunggak tagihan</p>
                  </div>
                </div>
                <Link
                  href="/admin/unit"
                  className="px-3 py-1.5 bg-white border border-cream-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-cream-50 transition-colors"
                >
                  Lihat
                </Link>
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-blue-50/60 border border-blue-200/50">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-gray-900">2 pengumuman</p>
                    <p className="text-[11px] text-gray-500">masih draf</p>
                  </div>
                </div>
                <Link
                  href="/admin/pengumuman"
                  className="px-3 py-1.5 bg-white border border-cream-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-cream-50 transition-colors"
                >
                  Buka
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-cream-200 mt-4 text-[11px] text-gray-400">
            Pembaruan otomatis dari sistem VA per 5 menit
          </div>
        </div>
      </div>

      {/* Bottom: Transaksi Terbaru */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-gray-900">Transaksi terbaru</h3>
          <Link
            href="/admin/verifikasi"
            className="text-xs text-[#8B6914] hover:underline font-semibold"
          >
            Lihat semua →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3">Unit</th>
                <th className="pb-3">Pemilik</th>
                <th className="pb-3">Jenis</th>
                <th className="pb-3">Jumlah</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {dummyVerificationList.slice(0, 4).map((tx) => (
                <tr key={tx.id} className="hover:bg-cream-50/60 transition-colors">
                  <td className="py-3 font-bold text-gray-900">{tx.unit}</td>
                  <td className="py-3 text-gray-600">{tx.owner}</td>
                  <td className="py-3 text-gray-500">IPL, Air, Listrik</td>
                  <td className="py-3 font-semibold text-gray-800">{formatRupiah(tx.amount)}</td>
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
