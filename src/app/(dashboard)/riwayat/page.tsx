'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import {
  TrendingUp,
  Receipt,
  Download,
  Calendar,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Droplets,
  Filter,
} from 'lucide-react'
import { dummyPaymentHistory, dummyUsageChart, dummyResident } from '@/lib/dummy-data'
import { formatRupiah, formatShortDate } from '@/lib/utils'

// Custom Tooltip for Area Chart (Total Pengeluaran)
const CustomCurrencyTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3.5 rounded-2xl shadow-xl border border-cream-300 text-xs space-y-1">
        <p className="font-bold text-gray-800">{label} 2026</p>
        <p className="text-primary-600 font-semibold text-sm">
          Total: {formatRupiah(payload[0].value)}
        </p>
      </div>
    )
  }
  return null
}

// Custom Tooltip for Usage Bar Charts
const CustomUsageTooltip = ({ active, payload, label, unit }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3.5 rounded-2xl shadow-xl border border-cream-300 text-xs space-y-1">
        <p className="font-bold text-gray-800">{label} 2026</p>
        <p className="text-amber-600 font-semibold text-sm">
          Pemakaian: {payload[0].value} {unit}
        </p>
      </div>
    )
  }
  return null
}

export default function RiwayatPage() {
  const [selectedYear, setSelectedYear] = useState('2026')
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'pending'>('all')
  const [paymentHistory, setPaymentHistory] = useState(dummyPaymentHistory)

  const getPeriodLabel = (item: any): string => {
    const raw = String(item.period || item.bill_type || '').trim()
    const match = raw.match(/(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+\d{4}/i)
    if (match) return match[0]
    const d = new Date(item.paid_at || Date.now())
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    }
    return 'November 2026'
  }

  const getPeriodSortKey = (label: string): number => {
    const months = [
      'januari', 'februari', 'maret', 'april', 'mei', 'juni',
      'juli', 'agustus', 'september', 'oktober', 'november', 'desember',
    ]
    const lower = label.toLowerCase()
    const mIdx = months.findIndex((m) => lower.includes(m))
    const yMatch = label.match(/\d{4}/)
    const year = yMatch ? Number(yMatch[0]) : 2026
    return year * 12 + (mIdx >= 0 ? mIdx : 10)
  }

  useEffect(() => {
    const syncHistory = () => {
      try {
        const saved = localStorage.getItem('spendly_payment_history')
        const parsed = saved ? JSON.parse(saved) : []
        const combined = Array.isArray(parsed) ? [...parsed, ...dummyPaymentHistory] : dummyPaymentHistory

        // Deduplikasi: maksimal 1 riwayat per bulan (ambil yang paling baru)
        const byMonth = new Map<string, any>()
        combined.forEach((item: any) => {
          const label = getPeriodLabel(item)
          if (!byMonth.has(label)) {
            byMonth.set(label, { ...item, period: label, bill_type: label })
          }
        })
        setPaymentHistory(Array.from(byMonth.values()))
      } catch {
        setPaymentHistory(dummyPaymentHistory)
      }
    }
    syncHistory()
    window.addEventListener('storage', syncHistory)
    window.addEventListener('focus', syncHistory)
    return () => {
      window.removeEventListener('storage', syncHistory)
      window.removeEventListener('focus', syncHistory)
    }
  }, [])

  const filteredHistory = paymentHistory
    .filter((item) => {
      if (statusFilter === 'all') return true
      return item.status === statusFilter
    })
    .sort((a: any, b: any) => getPeriodSortKey(getPeriodLabel(b)) - getPeriodSortKey(getPeriodLabel(a)))

  // Calculate statistics
  const totalPaidThisYear = paymentHistory.reduce((sum, item) => sum + item.amount, 0)
  const averageMonthly = Math.round(totalPaidThisYear / Math.max(1, paymentHistory.length))

  // Grafik tren pengeluaran dinamis mengikuti pembayaran selesai & bulannya
  const monthNamesMap: Record<string, string> = {
    januari: 'Jan', februari: 'Feb', maret: 'Mar', april: 'Apr', mei: 'Mei', juni: 'Jun',
    juli: 'Jul', agustus: 'Agu', september: 'Sep', oktober: 'Okt', november: 'Nov', desember: 'Des',
  }
  const extraByMonth: Record<string, number> = {}
  paymentHistory
    .filter((p) => !dummyPaymentHistory.some((d) => d.id === p.id))
    .forEach((p: any) => {
      const labelSource = String(p.period || p.bill_type || '').toLowerCase()
      const matchedKey = Object.keys(monthNamesMap).find((m) => labelSource.includes(m))
      const shortMonth = matchedKey ? monthNamesMap[matchedKey] : 'Nov'
      extraByMonth[shortMonth] = (extraByMonth[shortMonth] || 0) + (Number(p.amount) || 0)
    })

  const baseChart = dummyUsageChart.map((point) => ({
    ...point,
    total: point.total + (extraByMonth[point.month] || 0),
  }))
  const extraMonths = Object.keys(extraByMonth)
    .filter((m) => !dummyUsageChart.some((d) => d.month === m))
    .map((m) => ({
      month: m,
      listrik: 410,
      air: 18,
      total: extraByMonth[m],
    }))
  const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const liveUsageChart = [...baseChart, ...extraMonths].sort((a, b) => {
    const idxA = monthOrder.indexOf(a.month)
    const idxB = monthOrder.indexOf(b.month)
    const normA = idxA <= 1 ? idxA + 12 : idxA
    const normB = idxB <= 1 ? idxB + 12 : idxB
    return normA - normB
  })

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Riwayat Pembayaran &amp; Tren</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Pantau riwayat transaksi dan perbandingan pemakaian utilitas bulanan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Fitur unduh laporan PDF akan segera tersedia.')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-cream-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-cream-50 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-gray-500" />
            Unduh Rekap (PDF)
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500">Total Terbayar (6 Bln)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatRupiah(totalPaidThisYear)}</p>
          <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> 6 tagihan telah diselesaikan
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500">Rata-rata Pengeluaran</span>
            <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatRupiah(averageMonthly)}</p>
          <p className="text-xs text-gray-500 mt-1">Per bulan (Listrik, Air, IPL)</p>
        </div>

        <div className="glass-card p-6 border-amber-200/60 bg-amber-50/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-800">Tren Pemakaian Terkini</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-900">412 kWh</p>
          <p className="text-xs text-amber-700 mt-1 font-medium">
            Listrik tertinggi pada bulan November (+17 kWh)
          </p>
        </div>
      </div>

      {/* CHART 1: Total Pengeluaran Bulanan Area Chart */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Grafik Pembayaran Bulanan (Rp)
            </h3>
            <p className="text-xs text-gray-500">
              Grafik pengeluaran total tagihan dari Juni hingga November 2026
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs bg-cream-100 p-1.5 rounded-xl text-gray-600">
            <span className="w-3 h-3 rounded-full bg-[#8B6914] inline-block" />
            Total Tagihan (Rp)
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={liveUsageChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B6914" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#8B6914" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE8D8" vertical={false} />
              <XAxis dataKey="month" stroke="#9E8F7A" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#9E8F7A"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${(val / 1000000).toFixed(1)}jt`}
              />
              <Tooltip content={<CustomCurrencyTooltip />} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#8B6914"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorTotal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CHART 2 & 3: Detailed Utility Comparison Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Listrik Bar Chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-900">Perbandingan Pemakaian Listrik</h4>
                <p className="text-xs text-gray-500">Satuan kilowatt-hour (kWh)</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-1 rounded-md bg-amber-100 text-amber-800">
              Nov: 412 kWh
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={liveUsageChart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE8D8" vertical={false} />
                <XAxis dataKey="month" stroke="#9E8F7A" fontSize={12} tickLine={false} />
                <YAxis stroke="#9E8F7A" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomUsageTooltip unit="kWh" />} />
                <Bar dataKey="listrik" fill="#E4A836" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-gray-500 mt-2 text-center">
            Pemakaian bulan November naik <strong className="text-amber-800">17 kWh</strong> dibanding Oktober (412 vs 395 kWh)
          </p>
        </div>

        {/* Air Bar Chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-900">Perbandingan Pemakaian Air</h4>
                <p className="text-xs text-gray-500">Satuan meter kubik (m³)</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-1 rounded-md bg-blue-100 text-blue-800">
              Nov: 18 m³
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={liveUsageChart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE8D8" vertical={false} />
                <XAxis dataKey="month" stroke="#9E8F7A" fontSize={12} tickLine={false} />
                <YAxis stroke="#9E8F7A" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomUsageTooltip unit="m³" />} />
                <Bar dataKey="air" fill="#4299E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-gray-500 mt-2 text-center">
            Pemakaian air relatif stabil di kisaran <strong className="text-blue-800">15–18 m³</strong> per bulan
          </p>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
          <h3 className="text-base font-bold text-gray-900">Riwayat Pembayaran Sebelumnya</h3>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-cream-100 text-xs font-semibold text-gray-700 border border-cream-300 rounded-xl px-3 py-1.5 focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="success">Lunas</option>
              <option value="pending">Menunggu</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-cream-200">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="py-4 flex items-center justify-between hover:bg-cream-50/80 px-3 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-900">{item.period_label}</p>
                  <p className="text-xs text-gray-400">
                    Dibayar pada {formatShortDate(item.paid_at)} via BCA Virtual Account
                  </p>
                </div>
              </div>

              <div className="text-right flex items-center gap-4">
                <div>
                  <p className="text-base font-bold text-gray-900">{formatRupiah(item.amount)}</p>
                  <span className="badge-paid mt-0.5">Lunas</span>
                </div>
                <button
                  onClick={() => alert(`Struk pembayaran periode ${item.period_label} berhasil diunduh.`)}
                  className="p-2 text-gray-400 hover:text-primary-600 hover:bg-cream-100 rounded-lg transition-all"
                  title="Unduh Struk"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
