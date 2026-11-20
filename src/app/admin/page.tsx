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
  CheckCheck,
  PowerOff,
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

  // State dinamis untuk 4 item tindakan prioritas
  const [paymentCount, setPaymentCount] = useState<number>(14)
  const [unpaidCount, setUnpaidCount] = useState<number>(42)
  const [draftCount, setDraftCount] = useState<number>(2)
  const [complaintCount, setComplaintCount] = useState<number>(2)

  // Cek localStorage saat mount
  useEffect(() => {
    const savedUnpaid = localStorage.getItem('spendly_unpaid_count')
    if (savedUnpaid !== null) setUnpaidCount(Number(savedUnpaid))

    const savedPayment = localStorage.getItem('spendly_payment_count')
    if (savedPayment !== null) setPaymentCount(Number(savedPayment))

    const savedDraft = localStorage.getItem('spendly_draft_count')
    if (savedDraft !== null) setDraftCount(Number(savedDraft))

    const savedComplaint = localStorage.getItem('spendly_complaint_count')
    if (savedComplaint !== null) setComplaintCount(Number(savedComplaint))
  }, [])

  // Fungsi untuk menyelesaikan SEMUA tindakan sekaligus (nonaktifkan seluruh fungsi sign & lampu)
  const handleCompleteAll = () => {
    setPaymentCount(0)
    setUnpaidCount(0)
    setDraftCount(0)
    setComplaintCount(0)
    localStorage.setItem('spendly_payment_count', '0')
    localStorage.setItem('spendly_unpaid_count', '0')
    localStorage.setItem('spendly_draft_count', '0')
    localStorage.setItem('spendly_complaint_count', '0')
    setToastMessage('Semua tindakan prioritas telah diselesaikan. Seluruh lampu dan fungsi sign telah dinonaktifkan.')
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Fungsi untuk mengaktifkan kembali semua data semula
  const handleResetAll = () => {
    setPaymentCount(14)
    setUnpaidCount(42)
    setDraftCount(2)
    setComplaintCount(2)
    localStorage.removeItem('spendly_payment_count')
    localStorage.removeItem('spendly_unpaid_count')
    localStorage.removeItem('spendly_draft_count')
    localStorage.removeItem('spendly_complaint_count')
    setToastMessage('Semua tindakan prioritas diaktifkan kembali.')
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Toggle individu untuk tiap item
  const handleToggleItem = (id: string) => {
    if (id === 'payment') {
      const next = paymentCount > 0 ? 0 : 14
      setPaymentCount(next)
      localStorage.setItem('spendly_payment_count', String(next))
      setToastMessage(next === 0 ? '14 pembayaran diverifikasi. Lampu konfirmasi nonaktif.' : '14 pembayaran baru diaktifkan kembali.')
    } else if (id === 'unpaid') {
      const next = unpaidCount > 0 ? 0 : 42
      setUnpaidCount(next)
      localStorage.setItem('spendly_unpaid_count', String(next))
      setToastMessage(next === 0 ? 'Semua unit ditandai lunas. Lampu penunggak nonaktif.' : '42 unit belum bayar diaktifkan kembali.')
    } else if (id === 'draft') {
      const next = draftCount > 0 ? 0 : 2
      setDraftCount(next)
      localStorage.setItem('spendly_draft_count', String(next))
      setToastMessage(next === 0 ? 'Draf pengumuman telah diterbitkan. Lampu draf nonaktif.' : '2 draf pengumuman diaktifkan kembali.')
    } else if (id === 'complaint') {
      const next = complaintCount > 0 ? 0 : 2
      setComplaintCount(next)
      localStorage.setItem('spendly_complaint_count', String(next))
      setToastMessage(next === 0 ? 'Semua pengaduan selesai ditangani. Lampu pengaduan nonaktif.' : '2 pengaduan baru diaktifkan kembali.')
    }
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleBroadcastReminder = () => {
    if (unpaidCount === 0) {
      setToastMessage('Tidak ada tagihan tertunggak. Semua unit telah melunasi tagihan.')
    } else {
      setToastMessage(`Surat tagihan dan pesan WhatsApp peringatan berhasil dikirim serentak ke ${unpaidCount} unit yang belum bayar.`)
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Konfigurasi 4 item Tindakan Prioritas
  const priorityItems = [
    {
      id: 'payment',
      count: paymentCount,
      label: `${paymentCount} pembayaran baru`,
      emptyLabel: 'Semua pembayaran terverifikasi',
      desc: 'Menunggu konfirmasi admin',
      emptyDesc: 'Fungsi dinonaktifkan (selesai)',
      href: '/admin/verifikasi',
      btnLabel: 'Cek',
      btnStyle: 'bg-[#8B6914] text-white hover:bg-[#A88642]',
      bgRow: paymentCount > 0
        ? 'bg-amber-50/70 border-amber-200/70 hover:border-amber-400 hover:bg-amber-50'
        : 'bg-gray-50/70 border-gray-200/80 opacity-70',
      dotColor: 'bg-amber-500',
      glowColor: 'shadow-amber-500/40',
      beaconClass: 'beacon-amber',
      hoverText: paymentCount > 0 ? 'group-hover:text-amber-950' : 'text-gray-500',
    },
    {
      id: 'unpaid',
      count: unpaidCount,
      label: `${unpaidCount} unit belum bayar`,
      emptyLabel: 'Semua unit sudah lunas',
      desc: 'Mendekati jatuh tempo',
      emptyDesc: 'Fungsi dinonaktifkan (selesai)',
      href: '/admin/unit',
      btnLabel: 'Buka',
      btnStyle: 'bg-white border border-red-200 text-red-700 hover:bg-red-50',
      bgRow: unpaidCount > 0
        ? 'bg-red-50/70 border-red-200/70 hover:border-red-400 hover:bg-red-50'
        : 'bg-gray-50/70 border-gray-200/80 opacity-70',
      dotColor: 'bg-red-500',
      glowColor: 'shadow-red-500/40',
      beaconClass: 'beacon-red',
      hoverText: unpaidCount > 0 ? 'group-hover:text-red-950' : 'text-gray-500',
    },
    {
      id: 'draft',
      count: draftCount,
      label: `${draftCount} draf pengumuman`,
      emptyLabel: 'Semua pengumuman terbit',
      desc: 'Siap untuk diterbitkan',
      emptyDesc: 'Fungsi dinonaktifkan (selesai)',
      href: '/admin/pengumuman',
      btnLabel: 'Edit',
      btnStyle: 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50',
      bgRow: draftCount > 0
        ? 'bg-blue-50/70 border-blue-200/70 hover:border-blue-400 hover:bg-blue-50'
        : 'bg-gray-50/70 border-gray-200/80 opacity-70',
      dotColor: 'bg-blue-500',
      glowColor: 'shadow-blue-500/40',
      beaconClass: 'beacon-blue',
      hoverText: draftCount > 0 ? 'group-hover:text-blue-950' : 'text-gray-500',
    },
    {
      id: 'complaint',
      count: complaintCount,
      label: `${complaintCount} pengaduan baru`,
      emptyLabel: 'Semua pengaduan selesai',
      desc: 'Perlu ditangani segera',
      emptyDesc: 'Fungsi dinonaktifkan (selesai)',
      href: '/admin/pengaduan',
      btnLabel: 'Tangani',
      btnStyle: 'bg-white border border-orange-200 text-orange-700 hover:bg-orange-50',
      bgRow: complaintCount > 0
        ? 'bg-orange-50/70 border-orange-200/70 hover:border-orange-400 hover:bg-orange-50'
        : 'bg-gray-50/70 border-gray-200/80 opacity-70',
      dotColor: 'bg-orange-500',
      glowColor: 'shadow-orange-500/40',
      beaconClass: 'beacon-orange',
      hoverText: complaintCount > 0 ? 'group-hover:text-orange-950' : 'text-gray-500',
    },
  ]

  const activeCount = priorityItems.filter((i) => i.count > 0).length
  const isAllCompleted = activeCount === 0

  // Nilai dinamis untuk kartu ringkasan
  const totalTunggakanNominal = unpaidCount > 0 ? 113650000 : 0
  const totalLunasNominal = unpaidCount > 0 ? 298700000 : 412350000
  const lunasUnitCount = unpaidCount > 0 ? 108 : 150
  const lunasPercentage = unpaidCount > 0 ? '72%' : '100%'

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title & Top Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Pengelola</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Laporan penerimaan iuran dan status operasional unit bulan November 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Utama: Selesaikan Semua / Aktifkan Kembali */}
          <button
            onClick={isAllCompleted ? handleResetAll : handleCompleteAll}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95 ${
              isAllCompleted
                ? 'bg-gray-800 hover:bg-gray-900 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
            title={
              isAllCompleted
                ? 'Klik untuk mengaktifkan kembali semua data simulasi'
                : 'Klik untuk menyelesaikan semua tindakan dan menonaktifkan seluruh lampu sign'
            }
          >
            {isAllCompleted ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Aktifkan Kembali Semua Tindakan
              </>
            ) : (
              <>
                <CheckCheck className="w-3.5 h-3.5" />
                Selesaikan Semua Tindakan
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
                  onClick={() => handleToggleItem('unpaid')}
                  className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl text-center transition-colors whitespace-nowrap shadow-sm"
                >
                  Reset Status Unit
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
        <div
          className={`bg-white p-5 rounded-2xl border shadow-sm transition-colors ${
            paymentCount > 0 ? 'border-amber-300/60 bg-amber-50/20' : 'border-gray-200 bg-gray-50/20'
          }`}
        >
          <span
            className={`text-xs font-semibold block mb-1 ${
              paymentCount > 0 ? 'text-amber-800' : 'text-gray-500'
            }`}
          >
            Menunggu konfirmasi
          </span>
          <p
            className={`text-xl font-bold ${
              paymentCount > 0 ? 'text-amber-900' : 'text-gray-700'
            }`}
          >
            {paymentCount} transaksi
          </p>
          <p
            className={`text-xs font-medium mt-2 ${
              paymentCount > 0 ? 'text-amber-700' : 'text-gray-400'
            }`}
          >
            {paymentCount > 0 ? 'Perlu diverifikasi hari ini' : 'Semua transaksi selesai diverifikasi'}
          </p>
        </div>

        {/* Card 4: Tunggakan */}
        <div
          className={`bg-white p-5 rounded-2xl border shadow-sm transition-colors ${
            unpaidCount > 0 ? 'border-red-200 bg-red-50/20' : 'border-emerald-200 bg-emerald-50/20'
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

        {/* WIDGET TINDAKAN PRIORITAS — FUNGSI DINONAKTIFKAN JIKA SUDAH DISELESAIKAN SEMUANYA */}
        <div
          className={`bg-white p-6 rounded-3xl border shadow-sm flex flex-col justify-between transition-all duration-300 ${
            isAllCompleted ? 'border-gray-200 bg-gray-50/30' : 'border-cream-300'
          }`}
        >
          <div>
            {/* Header Bagian Tindakan Prioritas */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3
                  className={`text-sm font-bold transition-colors ${
                    isAllCompleted ? 'text-gray-500' : 'text-gray-900'
                  }`}
                >
                  Tindakan prioritas
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                    activeCount > 0
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}
                >
                  {activeCount > 0 ? `${activeCount} Perlu Respon` : '0 Perlu Respon'}
                </span>
              </div>

              {/* Status Sign: AKTIF vs NONAKTIF TOTAL */}
              {activeCount > 0 ? (
                <div className="sign-pulse flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[10px] font-bold text-red-600 border border-red-200/80 shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="beacon-red absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span>Sign Aktif</span>
                </div>
              ) : (
                /* FUNGSI DINONAKTIFKAN: Sign Nonaktif abu-abu tanpa animasi */
                <div
                  className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 text-[10px] font-bold text-gray-500 border border-gray-300"
                  title="Seluruh tindakan selesai — fungsi sign dinonaktifkan"
                >
                  <PowerOff className="w-2.5 h-2.5 text-gray-400" />
                  <span>Sign Nonaktif</span>
                </div>
              )}
            </div>

            {/* Banner Khusus Saat Semua Selesai */}
            {isAllCompleted && (
              <div className="mb-3.5 p-2.5 rounded-xl bg-gray-100 border border-gray-200 text-center">
                <p className="text-[11px] font-semibold text-gray-600 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Semua tindakan selesai — seluruh fungsi indikator dinonaktifkan
                </p>
              </div>
            )}

            {/* List 4 Tindakan Prioritas */}
            <div className="space-y-3.5">
              {priorityItems.map((item) => {
                const isItemDone = item.count === 0

                return (
                  <div
                    key={item.id}
                    className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all duration-200 ${
                      item.bgRow
                    } ${isItemDone ? 'cursor-default' : 'hover:shadow-sm hover:scale-[1.01]'}`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Lampu Indikator: MATI / NONAKTIF jika item.count === 0 */}
                      <div className="relative flex h-3 w-3 flex-shrink-0">
                        {!isItemDone ? (
                          <>
                            <span
                              className={`${item.beaconClass} absolute inline-flex h-full w-full rounded-full ${item.dotColor} opacity-75`}
                            ></span>
                            <span
                              className={`relative inline-flex rounded-full h-3 w-3 ${item.dotColor} shadow-sm ${item.glowColor}`}
                            ></span>
                          </>
                        ) : (
                          /* LAMPU PADAM: Titik abu-abu statis tanpa kelap-kelip */
                          <span
                            className="relative inline-flex rounded-full h-3 w-3 bg-gray-300"
                            title="Lampu mati (telah diselesaikan)"
                          ></span>
                        )}
                      </div>

                      <div>
                        <p
                          className={`text-xs font-bold transition-colors ${
                            !isItemDone ? 'text-gray-900 ' + item.hoverText : 'text-gray-400'
                          }`}
                        >
                          {!isItemDone ? item.label : item.emptyLabel}
                        </p>
                        <p className={`text-[11px] ${!isItemDone ? 'text-gray-500' : 'text-gray-400'}`}>
                          {!isItemDone ? item.desc : item.emptyDesc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Tombol Toggle Individu untuk pengujian */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleItem(item.id)
                        }}
                        className={`p-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                          !isItemDone
                            ? 'bg-black/5 hover:bg-black/10 text-gray-600'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-500'
                        }`}
                        title={
                          !isItemDone
                            ? `Tandai ${item.id} selesai (matikan lampu)`
                            : `Aktifkan kembali ${item.id}`
                        }
                      >
                        {!isItemDone ? <Check className="w-3 h-3" /> : <RotateCcw className="w-3 h-3" />}
                      </button>

                      {/* Tombol Aksi: AKTIF vs NONAKTIF */}
                      {!isItemDone ? (
                        <Link
                          href={item.href}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-xs active:scale-95 ${item.btnStyle}`}
                        >
                          {item.btnLabel}
                        </Link>
                      ) : (
                        /* FUNGSI TOMBOL DINONAKTIFKAN */
                        <span
                          className="px-2.5 py-1 text-[11px] font-semibold text-gray-400 bg-gray-200/60 rounded-xl cursor-not-allowed select-none border border-gray-200"
                          title="Fungsi dinonaktifkan karena tugas telah selesai"
                        >
                          Nonaktif
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Footer Card Tindakan Prioritas */}
          <div className="pt-4 border-t border-cream-200 mt-4 flex items-center justify-between text-[11px] text-gray-500">
            {!isAllCompleted ? (
              <span className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="beacon-emerald absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Sinkronisasi server bank aktif
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-gray-400">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-300"></span>
                Sistem siaga (semua fungsi nonaktif)
              </span>
            )}
            <span className={`font-mono text-[10px] ${!isAllCompleted ? 'text-gray-400' : 'text-gray-300'}`}>
              {!isAllCompleted ? 'Live VA' : 'Standby'}
            </span>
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
