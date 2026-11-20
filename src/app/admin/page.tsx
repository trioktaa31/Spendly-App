'use client'

import { useState, useEffect } from 'react'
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
  MessageSquareWarning,
  Check,
  RotateCcw,
} from 'lucide-react'
import {
  dummyRevenue6Months,
  dummyVerificationList,
  dummyComplaints,
} from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function AdminDashboardPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [showAlertBanner, setShowAlertBanner] = useState(true)

  // State untuk tunggakan — bisa disimulasikan lunas (0) agar user bisa menguji lampu mati
  const [unpaidCount, setUnpaidCount] = useState<number>(42)

  // Cek localStorage saat mount jika user sebelumnya sudah mensimulasikan
  useEffect(() => {
    const saved = localStorage.getItem('spendly_unpaid_count')
    if (saved !== null) {
      setUnpaidCount(Number(saved))
    }
  }, [])

  const handleToggleTunggakan = () => {
    if (unpaidCount > 0) {
      setUnpaidCount(0)
      localStorage.setItem('spendly_unpaid_count', '0')
      setToastMessage('Semua tunggakan (42 unit) berhasil ditandai lunas. Lampu indikator penunggak otomatis dimatikan.')
    } else {
      setUnpaidCount(42)
      localStorage.setItem('spendly_unpaid_count', '42')
      setToastMessage('Status tunggakan dikembalikan ke 42 unit. Lampu peringatan aktif kembali.')
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handleBroadcastReminder = () => {
    if (unpaidCount === 0) {
      setToastMessage('Tidak ada tagihan tertunggak. Semua unit telah melunasi tagihan.')
    } else {
      setToastMessage(`Surat tagihan dan pesan WhatsApp peringatan berhasil dikirim serentak ke ${unpaidCount} unit yang belum bayar.`)
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Hitung pengaduan baru yang belum ditangani
  const newComplaintsCount = dummyComplaints.filter((c) => c.status === 'baru').length

  // Data item Tindakan Prioritas — jika count = 0, lampu otomatis MATI total (titik abu-abu statis)
  const priorityItems = [
    {
      id: 'payment',
      count: 14,
      label: '14 pembayaran baru',
      emptyLabel: 'Semua pembayaran terkonfirmasi',
      desc: 'Menunggu konfirmasi admin',
      emptyDesc: 'Tidak ada pembayaran tertunda',
      href: '/admin/verifikasi',
      btnLabel: 'Cek',
      btnStyle: 'bg-[#8B6914] text-white hover:bg-[#A88642]',
      bgRow: 'bg-amber-50/70 border-amber-200/70 hover:border-amber-400 hover:bg-amber-50',
      dotColor: 'bg-amber-500',
      glowColor: 'shadow-amber-500/40',
      beaconClass: 'beacon-amber',
      hoverText: 'group-hover:text-amber-950',
    },
    {
      id: 'unpaid',
      count: unpaidCount,
      label: `${unpaidCount} unit belum bayar`,
      emptyLabel: 'Semua unit sudah lunas',
      desc: 'Mendekati jatuh tempo',
      emptyDesc: '0 unit menunggak (Lampu nonaktif)',
      href: '/admin/unit',
      btnLabel: 'Buka',
      btnStyle: 'bg-white border border-red-200 text-red-700 hover:bg-red-50',
      bgRow: unpaidCount > 0
        ? 'bg-red-50/70 border-red-200/70 hover:border-red-400 hover:bg-red-50'
        : 'bg-emerald-50/40 border-emerald-200/60 hover:bg-emerald-50',
      dotColor: 'bg-red-500',
      glowColor: 'shadow-red-500/40',
      beaconClass: 'beacon-red',
      hoverText: unpaidCount > 0 ? 'group-hover:text-red-950' : 'group-hover:text-emerald-950',
    },
    {
      id: 'draft',
      count: 2,
      label: '2 draf pengumuman',
      emptyLabel: 'Semua pengumuman terbit',
      desc: 'Siap untuk diterbitkan',
      emptyDesc: 'Tidak ada draf tertunda',
      href: '/admin/pengumuman',
      btnLabel: 'Edit',
      btnStyle: 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50',
      bgRow: 'bg-blue-50/70 border-blue-200/70 hover:border-blue-400 hover:bg-blue-50',
      dotColor: 'bg-blue-500',
      glowColor: 'shadow-blue-500/40',
      beaconClass: 'beacon-blue',
      hoverText: 'group-hover:text-blue-950',
    },
    {
      id: 'complaint',
      count: newComplaintsCount,
      label: `${newComplaintsCount} pengaduan baru`,
      emptyLabel: 'Semua pengaduan selesai',
      desc: 'Perlu ditangani segera',
      emptyDesc: 'Seluruh tiket telah diproses',
      href: '/admin/pengaduan',
      btnLabel: 'Tangani',
      btnStyle: 'bg-white border border-orange-200 text-orange-700 hover:bg-orange-50',
      bgRow: 'bg-orange-50/70 border-orange-200/70 hover:border-orange-400 hover:bg-orange-50',
      dotColor: 'bg-orange-500',
      glowColor: 'shadow-orange-500/40',
      beaconClass: 'beacon-orange',
      hoverText: 'group-hover:text-orange-950',
    },
  ]

  const activeCount = priorityItems.filter((i) => i.count > 0).length

  // Nilai dinamis untuk kartu ringkasan
  const totalTunggakanNominal = unpaidCount > 0 ? 113650000 : 0
  const totalLunasNominal = unpaidCount > 0 ? 298700000 : 412350000
  const lunasUnitCount = unpaidCount > 0 ? 108 : 150
  const lunasPercentage = unpaidCount > 0 ? '72%' : '100%'

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Pengelola</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Laporan penerimaan iuran dan status pembayaran unit bulan November 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Simulasi Tunggakan Selesai / Reset */}
          <button
            onClick={handleToggleTunggakan}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95 ${
              unpaidCount === 0
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700'
            }`}
            title="Klik untuk menguji kondisi semua tunggakan selesai (lampu mati) atau reset kembali"
          >
            {unpaidCount === 0 ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Tunggakan (42 Unit)
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Simulasi Semua Lunas (0 Unit)
              </>
            )}
          </button>

          {/* Tombol Kirim Tagihan Serentak */}
          {unpaidCount > 0 && (
            <button
              onClick={handleBroadcastReminder}
              className="flex items-center gap-2 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Kirim Tagihan Serentak ({unpaidCount} Unit)
            </button>
          )}
        </div>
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
            className={`p-4 rounded-2xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
              unpaidCount > 0
                ? 'bg-gradient-to-r from-red-500/10 via-amber-500/10 to-transparent border-red-300/80'
                : 'bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-emerald-300/80'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
                  unpaidCount > 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {unpaidCount > 0 ? (
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4
                    className={`font-bold text-sm ${
                      unpaidCount > 0 ? 'text-red-900' : 'text-emerald-900'
                    }`}
                  >
                    {unpaidCount > 0
                      ? 'Peringatan Jatuh Tempo Tagihan'
                      : 'Semua Tagihan Bulan Ini Lunas'}
                  </h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      unpaidCount > 0
                        ? 'bg-red-200 text-red-800'
                        : 'bg-emerald-200 text-emerald-800'
                    }`}
                  >
                    {unpaidCount > 0 ? 'Batas: 20 November 2026' : '100% Terkumpul'}
                  </span>
                </div>
                <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                  {unpaidCount > 0 ? (
                    <>
                      Terdapat <strong>{unpaidCount} unit belum bayar</strong> dengan total tagihan
                      mencapai{' '}
                      <strong className="text-red-700">{formatRupiah(totalTunggakanNominal)}</strong>.
                      Sebanyak 3 unit di antaranya telah menunggak lebih dari 2 bulan.
                    </>
                  ) : (
                    <>
                      Seluruh <strong>150 unit apartemen</strong> telah melunasi tagihan iuran
                      November 2026. Lampu peringatan tunggakan telah dinonaktifkan otomatis.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto">
              {unpaidCount > 0 ? (
                <Link
                  href="/admin/unit"
                  className="flex-1 md:flex-none px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl text-center transition-colors whitespace-nowrap shadow-sm"
                >
                  Lihat Daftar Penunggak
                </Link>
              ) : (
                <button
                  onClick={handleToggleTunggakan}
                  className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl text-center transition-colors whitespace-nowrap shadow-sm"
                >
                  Reset Simulasi
                </button>
              )}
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
          <p className="text-xl font-bold text-emerald-700">{formatRupiah(totalLunasNominal)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-2">
            {lunasUnitCount} unit ({lunasPercentage} terkumpul)
          </p>
        </div>

        {/* Card 3: Menunggu Verifikasi */}
        <div className="bg-white p-5 rounded-2xl border border-amber-300/60 bg-amber-50/20 shadow-sm">
          <span className="text-xs font-semibold text-amber-800 block mb-1">
            Menunggu konfirmasi
          </span>
          <p className="text-xl font-bold text-amber-900">14 transaksi</p>
          <p className="text-xs text-amber-700 font-medium mt-2">Perlu diverifikasi hari ini</p>
        </div>

        {/* Card 4: Tunggakan — berubah hijau jika 0 */}
        <div
          className={`bg-white p-5 rounded-2xl border shadow-sm transition-colors ${
            unpaidCount > 0
              ? 'border-red-200 bg-red-50/20'
              : 'border-emerald-200 bg-emerald-50/20'
          }`}
        >
          <span
            className={`text-xs font-semibold block mb-1 ${
              unpaidCount > 0 ? 'text-red-800' : 'text-emerald-800'
            }`}
          >
            Total tunggakan
          </span>
          <p
            className={`text-xl font-bold ${
              unpaidCount > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {formatRupiah(totalTunggakanNominal)}
          </p>
          <p
            className={`text-xs font-medium mt-2 ${
              unpaidCount > 0 ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {unpaidCount > 0 ? `${unpaidCount} unit belum melunasi` : 'Semua unit lunas (0 tunggakan)'}
          </p>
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

        {/* Perlu Tindakan Segera dengan Lampu Indikator Biasa (Halus & Elegan) */}
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-gray-900">Tindakan prioritas</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    activeCount > 0
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {activeCount > 0 ? `${activeCount} Perlu Respon` : 'Semua Terkendali'}
                </span>
              </div>

              {/* Status Lampu Sign Keseluruhan */}
              {activeCount > 0 ? (
                <div className="sign-pulse flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[10px] font-bold text-red-600 border border-red-200/80 shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="beacon-red absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span>Sign Aktif</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-50 text-[10px] font-bold text-gray-500 border border-gray-200">
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-300"></span>
                  <span>Sign Nonaktif</span>
                </div>
              )}
            </div>

            <div className="space-y-3.5">
              {priorityItems.map((item) => (
                <div
                  key={item.id}
                  className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl border hover:shadow-sm hover:scale-[1.01] transition-all duration-200 ${item.bgRow}`}
                >
                  <div className="flex items-center gap-3">
                    {/* Lampu Kelap-Kelip — MATI TOTAL jika count = 0 */}
                    <div className="relative flex h-3 w-3 flex-shrink-0">
                      {item.count > 0 ? (
                        <>
                          <span
                            className={`${item.beaconClass} absolute inline-flex h-full w-full rounded-full ${item.dotColor} opacity-75`}
                          ></span>
                          <span
                            className={`relative inline-flex rounded-full h-3 w-3 ${item.dotColor} shadow-sm ${item.glowColor}`}
                          ></span>
                        </>
                      ) : (
                        /* LAMPU MATI: Titik abu-abu statis tanpa kelap-kelip */
                        <span
                          className="relative inline-flex rounded-full h-3 w-3 bg-gray-300"
                          title="Lampu mati (semua selesai)"
                        ></span>
                      )}
                    </div>
                    <div>
                      <p className={`text-xs font-bold text-gray-900 ${item.hoverText} transition-colors`}>
                        {item.count > 0 ? item.label : item.emptyLabel}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {item.count > 0 ? item.desc : item.emptyDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Khusus row penunggak: Tombol langsung lunaskan/reset untuk pengujian */}
                    {item.id === 'unpaid' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleTunggakan()
                        }}
                        className={`px-2 py-1 text-[10px] font-semibold rounded-lg transition-all ${
                          unpaidCount > 0
                            ? 'bg-red-100 hover:bg-red-200 text-red-700'
                            : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                        }`}
                        title={
                          unpaidCount > 0
                            ? 'Klik untuk simulasi pelunasan (lampu padam)'
                            : 'Klik untuk mengembalikan status 42 unit'
                        }
                      >
                        {unpaidCount > 0 ? 'Lunaskan' : 'Reset'}
                      </button>
                    )}

                    {item.count > 0 ? (
                      <Link
                        href={item.href}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-xs active:scale-95 ${item.btnStyle}`}
                      >
                        {item.btnLabel}
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 rounded-xl">
                        <Check className="w-3 h-3" />
                        Selesai
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-cream-200 mt-4 flex items-center justify-between text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="beacon-emerald absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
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
