'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckSquare,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  Building,
  Filter,
  Send,
} from 'lucide-react'
import { dummyVerificationList } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function VerifikasiPembayaranPage() {
  const [list, setList] = useState(dummyVerificationList)
  const [activeTab, setActiveTab] = useState<'semua' | 'menunggu' | 'terverifikasi' | 'gagal'>('semua')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [sentFailedReminders, setSentFailedReminders] = useState<Record<string, string>>({})

  useEffect(() => {
    try {
      const savedRem = localStorage.getItem('spendly_failed_payment_reminders')
      if (savedRem) setSentFailedReminders(JSON.parse(savedRem))
    } catch {}
  }, [])

  useEffect(() => {
    const syncList = () => {
      const saved = localStorage.getItem('spendly_verification_list')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          setList(parsed)
          const pendingOrFailed = parsed.filter(
            (i: any) => i.status === 'menunggu' || i.status === 'gagal'
          ).length
          localStorage.setItem('spendly_payment_count', String(pendingOrFailed))
          return
        } catch (e) {}
      }
      const initialPendingOrFailed = dummyVerificationList.filter(
        (i) => i.status === 'menunggu' || i.status === 'gagal'
      ).length
      localStorage.setItem('spendly_payment_count', String(initialPendingOrFailed))
    }
    syncList()
    window.addEventListener('storage', syncList)
    window.addEventListener('focus', syncList)
    return () => {
      window.removeEventListener('storage', syncList)
      window.removeEventListener('focus', syncList)
    }
  }, [])

  const handleVerify = (id: string, unit: string) => {
    setList((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, status: 'terverifikasi' as const } : item))
      const remaining = updated.filter((i) => i.status === 'menunggu' || i.status === 'gagal').length
      localStorage.setItem('spendly_verification_list', JSON.stringify(updated))
      localStorage.setItem('spendly_payment_count', String(remaining))
      window.dispatchEvent(new Event('storage'))
      return updated
    })
    setToastMessage(`Pembayaran Unit ${unit} berhasil diverifikasi & status diubah menjadi Lunas!`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleVerifyAll = () => {
    setList((prev) => {
      const updated = prev.map((item) =>
        item.status === 'menunggu' ? { ...item, status: 'terverifikasi' as const } : item
      )
      const remaining = updated.filter((i) => i.status === 'gagal').length
      localStorage.setItem('spendly_verification_list', JSON.stringify(updated))
      localStorage.setItem('spendly_payment_count', String(remaining))
      window.dispatchEvent(new Event('storage'))
      return updated
    })
    setToastMessage('Semua pembayaran menunggu berhasil diverifikasi serentak!')
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleSendFailedReminder = (row: (typeof dummyVerificationList)[number]) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const nextSent = { ...sentFailedReminders, [row.id]: timeStr }
    setSentFailedReminders(nextSent)
    localStorage.setItem('spendly_failed_payment_reminders', JSON.stringify(nextSent))

    try {
      const existingRaw = localStorage.getItem('spendly_resident_notifications')
      const existing = existingRaw ? JSON.parse(existingRaw) : []
      const newNotif = {
        id: `notif-failed-${Date.now()}`,
        type: 'bill',
        title: `Pembayaran Gagal — Unit ${row.unit}`,
        message: `Pembayaran ${row.bank} VA sebesar ${formatRupiah(row.amount)} (${row.owner}) gagal diproses. Mohon lakukan pembayaran ulang melalui menu Tagihan.`,
        amount: row.amount,
        unit: row.unit,
        time: `${timeStr} WIB`,
        read: false,
      }
      localStorage.setItem('spendly_resident_notifications', JSON.stringify([newNotif, ...existing]))
      window.dispatchEvent(new Event('storage'))
    } catch {}

    setToastMessage(`Pengingat pembayaran gagal berhasil dikirimkan ke ${row.owner} (Unit ${row.unit})!`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const filteredList = list.filter((item) => {
    if (activeTab === 'semua') return true
    return item.status === activeTab
  })

  const countMenunggu = list.filter((item) => item.status === 'menunggu').length
  const countGagal = list.filter((item) => item.status === 'gagal').length

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Verifikasi Pembayaran</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Cek dan konfirmasi pembayaran Virtual Account yang masuk dari penghuni.
          </p>
        </div>

        {countMenunggu > 0 && (
          <button
            onClick={handleVerifyAll}
            className="px-3.5 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verifikasi Semua ({countMenunggu})
          </button>
        )}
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

      {/* Tabs and Period Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        {/* Tabs */}
        <div className="flex gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
          {[
            { id: 'semua', label: 'Semua' },
            { id: 'menunggu', label: `Menunggu (${countMenunggu})` },
            { id: 'terverifikasi', label: 'Terverifikasi' },
            { id: 'gagal', label: `Gagal (${countGagal})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Period badge */}
        <div className="text-xs font-semibold text-gray-600 bg-white border border-cream-300 px-3.5 py-1.5 rounded-xl">
          Periode: <strong className="text-gray-900">Nov 2026</strong>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 bg-cream-50/50 text-gray-400 font-semibold">
                <th className="py-3.5 px-5">Waktu</th>
                <th className="py-3.5 px-4">Unit</th>
                <th className="py-3.5 px-4">Pemilik</th>
                <th className="py-3.5 px-4">Bank VA</th>
                <th className="py-3.5 px-4">Jumlah</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filteredList.map((row) => (
                <tr key={row.id} className="hover:bg-cream-50/70 transition-colors">
                  <td className="py-3.5 px-5 text-gray-400 font-medium">{row.time}</td>
                  <td className="py-3.5 px-4 font-bold text-gray-900">{row.unit}</td>
                  <td className="py-3.5 px-4 font-semibold text-gray-800">{row.owner}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-md text-[11px]">
                      {row.bank}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-gray-900">
                    {formatRupiah(row.amount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        row.status === 'terverifikasi'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.status === 'menunggu'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {row.status === 'terverifikasi'
                        ? 'Terverifikasi'
                        : row.status === 'menunggu'
                        ? 'Menunggu'
                        : 'Gagal'}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {row.status === 'menunggu' ? (
                      <button
                        onClick={() => handleVerify(row.id, row.unit)}
                        className="px-3.5 py-1 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-lg font-semibold text-[11px] transition-colors shadow-sm active:scale-95"
                      >
                        Verifikasi
                      </button>
                    ) : row.status === 'gagal' ? (
                      <div className="inline-flex items-center gap-2 justify-end">
                        {sentFailedReminders[row.id] && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Terkirim {sentFailedReminders[row.id]}</span>
                          </span>
                        )}
                        <button
                          onClick={() => handleSendFailedReminder(row)}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-[11px] transition-colors shadow-sm inline-flex items-center gap-1.5 active:scale-95"
                        >
                          <Send className="w-3 h-3" />
                          <span>{sentFailedReminders[row.id] ? 'Kirim Ulang' : 'Kirim Pengingat'}</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700">Lunas ✓</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cream-200 text-xs text-gray-400">
          Menampilkan {filteredList.length} dari {list.length} transaksi
        </div>
      </div>
    </div>
  )
}
