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
} from 'lucide-react'
import {
  dummyRevenue6Months,
  dummyVerificationList,
  dummyComplaints,
  dummyAdminAnnouncements,
} from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'
import { MONTH_NAMES_ID } from '@/lib/sync-storage'

export default function AdminDashboardPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [showAlertBanner, setShowAlertBanner] = useState(true)

  // Jumlah tindakan yang menunggu respon (sinkron otomatis dari data/localStorage)
  const [paymentCount, setPaymentCount] = useState<number>(
    dummyVerificationList.filter((p) => p.status === 'menunggu' || p.status === 'gagal').length
  )
  const [unpaidCount, setUnpaidCount] = useState<number>(42)
  const [draftCount, setDraftCount] = useState<number>(2)
  const [complaintCount, setComplaintCount] = useState<number>(2)
  const [verifiedLive, setVerifiedLive] = useState<any[]>([])
  const [recentTx, setRecentTx] = useState<any[]>(dummyVerificationList.slice(0, 4))
  const [periodLabel, setPeriodLabel] = useState('November 2026')

  // Sinkronisasi otomatis dari localStorage saat halaman dimuat atau saat kembali ke tab ini
  const syncCountsFromStorage = () => {
    const savedPeriod = localStorage.getItem('spendly_resident_bill_period')
    if (savedPeriod) setPeriodLabel(savedPeriod)

    // 1. Verifikasi pembayaran (hanya yang menunggu atau gagal)
    const savedPayments = localStorage.getItem('spendly_verification_list')
    if (savedPayments) {
      try {
        const parsed = JSON.parse(savedPayments)
        const pendingOrFailed = parsed.filter(
          (p: any) => !p.awaitingPayment && (p.status === 'menunggu' || p.status === 'gagal')
        ).length
        setPaymentCount(pendingOrFailed)
        setVerifiedLive(parsed.filter((p: any) => p.status === 'terverifikasi' && p.verifiedAt))
        setRecentTx(parsed.filter((p: any) => !p.awaitingPayment).slice(0, 4))
      } catch (e) {}
    } else {
      const savedCount = localStorage.getItem('spendly_payment_count')
      if (savedCount !== null) setPaymentCount(Number(savedCount))
    }

    // 2. Unit belum bayar
    const savedUnpaid = localStorage.getItem('spendly_unpaid_count')
    if (savedUnpaid !== null) setUnpaidCount(Number(savedUnpaid))

    // 3. Draf pengumuman
    const savedAnn = localStorage.getItem('spendly_announcements')
    if (savedAnn) {
      try {
        const parsed = JSON.parse(savedAnn)
        const drafts = parsed.filter((a: any) => a.status === 'draf').length
        setDraftCount(drafts)
      } catch (e) {}
    } else {
      const savedDraft = localStorage.getItem('spendly_draft_count')
      if (savedDraft !== null) setDraftCount(Number(savedDraft))
    }

    // 4. Pengaduan baru
    const savedComplaints = localStorage.getItem('spendly_complaints')
    if (savedComplaints) {
      try {
        const parsed = JSON.parse(savedComplaints)
        const newOnes = parsed.filter((c: any) => c.status === 'baru').length
        setComplaintCount(newOnes)
      } catch (e) {}
    } else {
      const savedComp = localStorage.getItem('spendly_complaint_count')
      if (savedComp !== null) setComplaintCount(Number(savedComp))
    }
  }

  useEffect(() => {
    syncCountsFromStorage()

    // Pasang listener agar otomatis sinkron jika tab lain mengubah data
    window.addEventListener('storage', syncCountsFromStorage)
    window.addEventListener('focus', syncCountsFromStorage)
    return () => {
      window.removeEventListener('storage', syncCountsFromStorage)
      window.removeEventListener('focus', syncCountsFromStorage)
    }
  }, [])

  // ===== Grafik pemasukan: data bawaan + pembayaran yang sudah diverifikasi admin =====
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const monthKey = (label: string) => {
    const parts = label.split(' ')
    return Number(parts[1]) * 12 + MONTH_NAMES_ID.indexOf(parts[0])
  }
  const BASE_FIRST_KEY = 2026 * 12 + 5 // Juni 2026 = bulan pertama pada data bawaan grafik
  const liveRevenue = verifiedLive
    .map((i: any) => ({ key: monthKey(i.period || 'November 2026'), amount: Number(i.amount) || 0 }))
    .filter((r) => !Number.isNaN(r.key))
  const lastKey = Math.max(2026 * 12 + 10, ...liveRevenue.map((r) => r.key))
  const chartData = Array.from({ length: 6 }, (_, idx) => {
    const k = lastKey - 5 + idx
    const baseIdx = k - BASE_FIRST_KEY
    const base =
      baseIdx >= 0 && baseIdx < dummyRevenue6Months.length
        ? Number((dummyRevenue6Months[baseIdx] as any).amount) || 0
        : 0
    const extra = liveRevenue.filter((r) => r.key === k).reduce((sum, r) => sum + r.amount, 0) / 1000000
    return { month: MONTH_SHORT[k % 12], amount: Math.round((base + extra) * 100) / 100 }
  })
  const avgChart = Math.round(chartData.reduce((sum, r) => sum + r.amount, 0) / chartData.length)

  const handleBroadcastReminder = () => {
    if (unpaidCount === 0) {
      setToastMessage('Tidak ada tagihan tertunggak. Semua unit telah melunasi tagihan.')
    } else {
      setToastMessage(`Surat tagihan dan pesan WhatsApp peringatan berhasil dikirim serentak ke ${unpaidCount} unit yang belum bayar.`)
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  // Konfigurasi 4 item Tindakan Prioritas — Lampu otomatis MATI jika tindakan telah diselesaikan (count === 0)
  const priorityItems = [
    {
      id: 'payment',
      count: paymentCount,
      label: paymentCount > 0 ? `${paymentCount} pembayaran baru` : 'Semua pembayaran terverifikasi',
      desc: paymentCount > 0 ? 'Menunggu konfirmasi admin' : 'Tidak ada pembayaran tertunda',
      href: '/admin/verifikasi',
      btnLabel: paymentCount > 0 ? 'Cek' : 'Lihat',
      btnStyle: paymentCount > 0
        ? 'bg-[#8B6914] text-white hover:bg-[#A88642]'
        : 'bg-white border border-cream-300 text-gray-700 hover:bg-cream-100',
      bgRow: paymentCount > 0
        ? 'bg-amber-50/70 border-amber-200/70 hover:border-amber-400 hover:bg-amber-50'
        : 'bg-gray-50/70 border-gray-200/80',
      dotColor: 'bg-amber-500',
      glowColor: 'shadow-amber-500/40',
      beaconClass: 'beacon-amber',
      hoverText: paymentCount > 0 ? 'group-hover:text-amber-950' : 'text-gray-600',
    },
    {
      id: 'unpaid',
      count: unpaidCount,
      label: unpaidCount > 0 ? `${unpaidCount} unit belum bayar` : 'Semua unit sudah lunas',
      desc: unpaidCount > 0 ? 'Mendekati jatuh tempo' : '0 unit menunggak',
      href: '/admin/unit',
      btnLabel: 'Buka',
      btnStyle: unpaidCount > 0
        ? 'bg-white border border-red-200 text-red-700 hover:bg-red-50'
        : 'bg-white border border-cream-300 text-gray-700 hover:bg-cream-100',
      bgRow: unpaidCount > 0
        ? 'bg-red-50/70 border-red-200/70 hover:border-red-400 hover:bg-red-50'
        : 'bg-gray-50/70 border-gray-200/80',
      dotColor: 'bg-red-500',
      glowColor: 'shadow-red-500/40',
      beaconClass: 'beacon-red',
      hoverText: unpaidCount > 0 ? 'group-hover:text-red-950' : 'text-gray-600',
    },
    {
      id: 'draft',
      count: draftCount,
      label: draftCount > 0 ? `${draftCount} draf pengumuman` : 'Semua pengumuman terbit',
      desc: draftCount > 0 ? 'Siap untuk diterbitkan' : 'Tidak ada draf tertunda',
      href: '/admin/pengumuman',
      btnLabel: 'Edit',
      btnStyle: draftCount > 0
        ? 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50'
        : 'bg-white border border-cream-300 text-gray-700 hover:bg-cream-100',
      bgRow: draftCount > 0
        ? 'bg-blue-50/70 border-blue-200/70 hover:border-blue-400 hover:bg-blue-50'
        : 'bg-gray-50/70 border-gray-200/80',
      dotColor: 'bg-blue-500',
      glowColor: 'shadow-blue-500/40',
      beaconClass: 'beacon-blue',
      hoverText: draftCount > 0 ? 'group-hover:text-blue-950' : 'text-gray-600',
    },
    {
      id: 'complaint',
      count: complaintCount,
      label: complaintCount > 0 ? `${complaintCount} pengaduan baru` : 'Semua pengaduan selesai',
      desc: complaintCount > 0 ? 'Perlu ditangani segera' : 'Seluruh tiket telah diproses',
      href: '/admin/pengaduan',
      btnLabel: complaintCount > 0 ? 'Tangani' : 'Lihat',
      btnStyle: complaintCount > 0
        ? 'bg-white border border-orange-200 text-orange-700 hover:bg-orange-50'
        : 'bg-white border border-cream-300 text-gray-700 hover:bg-cream-100',
      bgRow: complaintCount > 0
        ? 'bg-orange-50/70 border-orange-200/70 hover:border-orange-400 hover:bg-orange-50'
        : 'bg-gray-50/70 border-gray-200/80',
      dotColor: 'bg-orange-500',
      glowColor: 'shadow-orange-500/40',
      beaconClass: 'beacon-orange',
      hoverText: complaintCount > 0 ? 'group-hover:text-orange-950' : 'text-gray-600',
    },
  ]

  // Jumlah tugas yang masih aktif membutuhkan tindakan
  const activeCount = priorityItems.filter((i) => i.count > 0).length
  const isAllCompleted = activeCount === 0

  // Nilai dinamis untuk kartu ringkasan
  const totalTunggakanNominal = unpaidCount > 0 ? 113650000 : 0
  const totalLunasNominal = unpaidCount > 0 ? 298700000 : 412350000
  const lunasUnitCount = unpaidCount > 0 ? 108 : 150
  const lunasPercentage = unpaidCount > 0 ? '72%' : '100%'

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Pengelola</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Laporan penerimaan iuran dan status operasional unit bulan {periodLabel}
          </p>
        </div>

        {unpaidCount > 0 && (
          <button
            onClick={handleBroadcastReminder}
            className="flex items-center gap-2 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Kirim Tagihan Serentak ({unpaidCount} Unit)
          </button>
        )}
      </div>

      {/* Visual Banner Veloura Residence */}
      <div className="relative overflow-hidden rounded-3xl border border-cream-300/70 bg-gradient-to-r from-[#FDFBF7] via-[#F7EFE1] to-[#EFE1C6] shadow-sm">
        <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-md space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 border border-cream-300 text-[10px] font-bold text-[#8B6914] uppercase tracking-wider">
              Veloura Residence • Tower A, B & C
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Pusat Kendali Operasional Apartemen
            </h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              Pantau arus kas iuran IPL, verifikasi pembayaran VA, pengaduan perbaikan unit, serta pengiriman paket penghuni secara real-time.
            </p>
          </div>
          <div className="hidden sm:block w-full md:w-[340px] h-[130px] rounded-2xl overflow-hidden border border-cream-300/60 bg-white/40 flex-shrink-0">
            <img
              src="/images/veloura-admin-banner.svg"
              alt="Ilustrasi Gedung Veloura Residence"
              className="w-full h-full object-cover"
            />
          </div>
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
                    {unpaidCount > 0 ? 'Batas: 20 ' + periodLabel : '100% Terkumpul'}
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
                      {periodLabel}. Lampu peringatan tunggakan telah dinonaktifkan otomatis.
                    </>
                  )}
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
              Rata-rata {avgChart} juta per bulan
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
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

        {/* WIDGET TINDAKAN PRIORITAS — LAMPU OTOMATIS MATI KETIKA TINDAKAN DISELESAIKAN */}
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            {/* Header Bagian Tindakan Prioritas */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-gray-900">Tindakan prioritas</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                    activeCount > 0
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {activeCount > 0 ? `${activeCount} Perlu Respon` : 'Semua Terkendali'}
                </span>
              </div>

              {/* Status Sign: AKTIF vs OTOMATIS MATI (NONAKTIF) */}
              {activeCount > 0 ? (
                <div className="sign-pulse flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[10px] font-bold text-red-600 border border-red-200/80 shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="beacon-red absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span>Sign Aktif</span>
                </div>
              ) : (
                /* OTOMATIS MATI: Sign Nonaktif abu-abu tanpa animasi kedip */
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-50 text-[10px] font-bold text-gray-500 border border-gray-200">
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-300"></span>
                  <span>Sign Nonaktif</span>
                </div>
              )}
            </div>

            {/* List 4 Tindakan Prioritas */}
            <div className="space-y-3.5">
              {priorityItems.map((item) => {
                const isItemDone = item.count === 0

                return (
                  <div
                    key={item.id}
                    className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all duration-200 ${
                      item.bgRow
                    } hover:shadow-sm hover:scale-[1.01]`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Lampu Indikator: OTOMATIS MATI jika tindakan telah diselesaikan (count === 0) */}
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
                          /* LAMPU MATI: Titik abu-abu statis tanpa kelap-kelip */
                          <span
                            className="relative inline-flex rounded-full h-3 w-3 bg-gray-300"
                            title="Lampu mati (tindakan telah selesai)"
                          ></span>
                        )}
                      </div>

                      <div>
                        <p className={`text-xs font-bold transition-colors ${item.hoverText}`}>
                          {item.label}
                        </p>
                        <p className="text-[11px] text-gray-500">{item.desc}</p>
                      </div>
                    </div>

                    <Link
                      href={item.href}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-xs active:scale-95 ${item.btnStyle}`}
                    >
                      {item.btnLabel}
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Footer Card Tindakan Prioritas */}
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
              {recentTx.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-cream-50/60 transition-colors">
                  <td className="py-3 font-bold text-gray-900">{tx.unit}</td>
                  <td className="py-3 text-gray-700 font-medium">{tx.owner}</td>
                  <td className="py-3 text-gray-500">
                    {Array.isArray(tx.rincian) && tx.rincian.length > 0
                      ? tx.rincian.map((r: any) => String(r.label).split(' (')[0].replace('Tagihan ', '')).join(', ')
                      : 'IPL, Air, Listrik'}
                  </td>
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
