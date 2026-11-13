'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  AlertCircle,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { dummyDebtors } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function LaporanAdminPage() {
  const [periode, setPeriode] = useState('November 2026')
  const [jenisFilter, setJenisFilter] = useState('Semua')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleReminder = (owner: string, unit: string) => {
    setToastMessage(`Pengingat surat tagihan berhasil dikirimkan ke Unit ${unit} (${owner}).`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  return (
    <div className="space-y-7 max-w-7xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Laporan</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Rekap pemasukan dan tunggakan per periode Veloura Residence.
        </p>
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

      {/* Top Filter and Export Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-cream-300 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold">Periode:</span>
            <select
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="bg-cream-100 border border-cream-300 rounded-xl px-3 py-1.5 font-bold text-gray-800 focus:outline-none"
            >
              <option value="November 2026">November 2026</option>
              <option value="Oktober 2026">Oktober 2026</option>
              <option value="September 2026">September 2026</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold">Jenis:</span>
            <select
              value={jenisFilter}
              onChange={(e) => setJenisFilter(e.target.value)}
              className="bg-cream-100 border border-cream-300 rounded-xl px-3 py-1.5 font-bold text-gray-800 focus:outline-none"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="IPL">IPL Saja</option>
              <option value="Air">Air Saja</option>
              <option value="Listrik">Listrik Saja</option>
            </select>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Mengunduh rekap laporan dalam format Excel (.xlsx)...')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-cream-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-cream-50 transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Ekspor Excel
          </button>
          <button
            onClick={() => alert('Mencetak rekap resmi PDF...')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#8B6914] text-white text-xs font-semibold rounded-xl hover:bg-[#A88642] transition-colors shadow-sm active:scale-95"
          >
            <FileText className="w-3.5 h-3.5" /> Ekspor PDF
          </button>
        </div>
      </div>

      {/* 3 Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Total pemasukan</span>
          <p className="text-2xl font-bold text-emerald-700">Rp 298.700.000</p>
          <p className="text-xs text-gray-400 mt-2">108 dari 150 unit sudah membayar</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Total tunggakan</span>
          <p className="text-2xl font-bold text-red-600">Rp 113.650.000</p>
          <p className="text-xs text-gray-400 mt-2">42 unit belum membayar</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-500 block mb-1">
              Tingkat pembayaran
            </span>
            <p className="text-2xl font-bold text-gray-900">72%</p>
          </div>
          <div className="w-full h-2 bg-cream-100 rounded-full overflow-hidden mt-3">
            <div className="h-full bg-emerald-500 rounded-full w-[72%]" />
          </div>
        </div>
      </div>

      {/* Table: Rekap per jenis tagihan */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-900">Rekap per jenis tagihan</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3">Jenis</th>
                <th className="pb-3">Terbit</th>
                <th className="pb-3">Terbayar</th>
                <th className="pb-3">Tunggakan</th>
                <th className="pb-3 text-right">Pembayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              <tr className="hover:bg-cream-50/50">
                <td className="py-3 font-bold text-gray-900">IPL</td>
                <td className="py-3 text-gray-700">Rp 168.400.000</td>
                <td className="py-3 text-emerald-700 font-medium">Rp 121.200.000</td>
                <td className="py-3 text-red-600">Rp 47.200.000</td>
                <td className="py-3 text-right font-bold text-gray-900">72%</td>
              </tr>
              <tr className="hover:bg-cream-50/50">
                <td className="py-3 font-bold text-gray-900">Air</td>
                <td className="py-3 text-gray-700">Rp 98.150.000</td>
                <td className="py-3 text-emerald-700 font-medium">Rp 70.300.000</td>
                <td className="py-3 text-red-600">Rp 27.850.000</td>
                <td className="py-3 text-right font-bold text-gray-900">72%</td>
              </tr>
              <tr className="hover:bg-cream-50/50">
                <td className="py-3 font-bold text-gray-900">Listrik</td>
                <td className="py-3 text-gray-700">Rp 145.800.000</td>
                <td className="py-3 text-emerald-700 font-medium">Rp 107.200.000</td>
                <td className="py-3 text-red-600">Rp 38.600.000</td>
                <td className="py-3 text-right font-bold text-gray-900">74%</td>
              </tr>
              <tr className="bg-cream-50/80 font-bold border-t-2 border-cream-200">
                <td className="py-3.5 text-gray-900">Total</td>
                <td className="py-3.5 text-gray-900">Rp 412.350.000</td>
                <td className="py-3.5 text-emerald-800">Rp 298.700.000</td>
                <td className="py-3.5 text-red-700">Rp 113.650.000</td>
                <td className="py-3.5 text-right text-gray-900">72%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Table: Unit dengan tunggakan terbesar */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-gray-900">Unit dengan tunggakan terbesar</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3 px-4">Unit</th>
                <th className="pb-3 px-4">Pemilik</th>
                <th className="pb-3 px-4">Lama Tunggakan</th>
                <th className="pb-3 px-4">Jumlah</th>
                <th className="pb-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {dummyDebtors.map((d, idx) => (
                <tr key={idx} className="hover:bg-cream-50/50">
                  <td className="py-3 px-4 font-bold text-gray-900">{d.unit}</td>
                  <td className="py-3 px-4 font-medium text-gray-700">{d.owner}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800">
                      {d.duration}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-red-600">{formatRupiah(d.amount)}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleReminder(d.owner, d.unit)}
                      className="px-3 py-1 bg-white border border-cream-300 rounded-lg text-gray-700 hover:bg-cream-100 font-semibold text-[11px] transition-colors shadow-sm"
                    >
                      Kirim pengingat
                    </button>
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
