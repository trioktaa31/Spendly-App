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
  Trash2,
} from 'lucide-react'
import { dummyVerificationList } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'
import {
  MONTH_NAMES_ID,
  getAllPeriods,
  STORAGE_KEYS,
  readStorage,
  getInitialPaymentHistory,
  updateUnitStatusInStorage,
} from '@/lib/sync-storage'

const BASE_PERIOD_LABEL = 'November 2026'

function periodKey(label: string): number {
  const [name, year] = label.split(' ')
  return Number(year) * 12 + MONTH_NAMES_ID.indexOf(name)
}

export default function VerifikasiPembayaranPage() {
  const [list, setList] = useState(dummyVerificationList)
  const [activeTab, setActiveTab] = useState<'semua' | 'menunggu' | 'terverifikasi' | 'gagal'>('semua')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [sentFailedReminders, setSentFailedReminders] = useState<Record<string, string>>({})
  const [detailRow, setDetailRow] = useState<any>(null)
  const [periodFilter, setPeriodFilter] = useState<string>(BASE_PERIOD_LABEL)
  const [periodChoices, setPeriodChoices] = useState<string[]>([BASE_PERIOD_LABEL])
  // Transaksi lama (data contoh) tidak punya periode, jadi dianggap November 2026
  const periodOf = (item: any): string => item.period || BASE_PERIOD_LABEL

  useEffect(() => {
    try {
      const last = localStorage.getItem('spendly_resident_bill_period')
      if (last) setPeriodFilter(last)
    } catch {}
  }, [])

  useEffect(() => {
    const labels = new Set<string>([BASE_PERIOD_LABEL])
    getAllPeriods().forEach((p) => labels.add(p.label))
    list.forEach((item: any) => {
      if (item.period) labels.add(item.period)
    })
    setPeriodChoices(Array.from(labels).sort((a, b) => periodKey(b) - periodKey(a)))
  }, [list])
  const nowLabel = () =>
    new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'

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
            (i: any) => !i.awaitingPayment && i.status === 'menunggu'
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

  const syncVerifiedSideEffects = (verifiedItems: any[]) => {
    if (verifiedItems.length === 0) return
    const verifiedUnits = new Set(verifiedItems.map((v) => v.unit))

    // 1. Update status unit di Data Unit menjadi 'lunas'
    try {
      const savedUnits = localStorage.getItem('spendly_units')
      if (savedUnits) {
        const parsedUnits = JSON.parse(savedUnits)
        const updatedUnits = parsedUnits.map((u: any) =>
          verifiedUnits.has(u.unit) ? { ...u, status: 'lunas' } : u
        )
        localStorage.setItem('spendly_units', JSON.stringify(updatedUnits))
        const unpaidTotal = updatedUnits.filter(
          (u: any) => u.status === 'belum_bayar' || u.status === 'menunggak'
        ).length
        localStorage.setItem('spendly_unpaid_count', String(unpaidTotal))
      }
    } catch {}

    // 2. Jika unit penghuni demo (A-12/05) diverifikasi, tandai tagihan lunas & masukkan ke Riwayat Penghuni
    const oktaItems = verifiedItems.filter((v) => v.unit === 'A-12/05')
    if (oktaItems.length > 0) {
      try {
        const savedBills = localStorage.getItem('spendly_resident_bills')
        if (savedBills) {
          const parsedBills = JSON.parse(savedBills)
          const updatedBills = parsedBills.map((b: any) => ({ ...b, status: 'paid' }))
          localStorage.setItem('spendly_resident_bills', JSON.stringify(updatedBills))
        }
      } catch {}

      try {
        const savedHistory = localStorage.getItem('spendly_payment_history')
        const currentHistory = savedHistory ? JSON.parse(savedHistory) : []
        const newEntries = oktaItems.map((v) => ({
          id: `pay-${v.id}-${Date.now()}`,
          bill_type: `Tagihan ${v.period || 'November 2026'}`,
          amount: v.amount,
          paid_at: new Date().toISOString().split('T')[0],
          status: 'success',
          method: v.bank || 'VA Bank',
        }))
        localStorage.setItem('spendly_payment_history', JSON.stringify([...newEntries, ...currentHistory]))
      } catch {}
    }
  }

  const handleVerify = (id: string, unit: string) => {
    setList((prev) => {
      const target = prev.find((item) => item.id === id)
      const updated = prev.map((item) => (item.id === id ? { ...item, status: 'terverifikasi' as const, verifiedAt: nowLabel() } : item))
      const remaining = updated.filter((i) => i.status === 'menunggu' || i.status === 'gagal').length
      localStorage.setItem('spendly_verification_list', JSON.stringify(updated))
      localStorage.setItem('spendly_payment_count', String(remaining))
      if (target) syncVerifiedSideEffects([target])
      window.dispatchEvent(new Event('storage'))
      return updated
    })
    setToastMessage(`Pembayaran Unit ${unit} berhasil diverifikasi & status diubah menjadi Lunas!`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleVerifyAll = () => {
    setList((prev) => {
      const newlyVerified = prev.filter(
        (item) => item.status === 'menunggu' && !(item as any).awaitingPayment && (periodFilter === 'semua' || periodOf(item) === periodFilter)
      )
      const updated = prev.map((item) =>
        item.status === 'menunggu' && !(item as any).awaitingPayment && (periodFilter === 'semua' || periodOf(item) === periodFilter)
          ? { ...item, status: 'terverifikasi' as const, verifiedAt: nowLabel() }
          : item
      )
      const remaining = updated.filter((i) => i.status === 'menunggu' || i.status === 'gagal').length
      localStorage.setItem('spendly_verification_list', JSON.stringify(updated))
      localStorage.setItem('spendly_payment_count', String(remaining))
      syncVerifiedSideEffects(newlyVerified)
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

  const handleDeleteFailed = (id: string, unit: string) => {
    setList((prev) => {
      const updated = prev.filter((item) => item.id !== id)
      const remaining = updated.filter((i: any) => !i.awaitingPayment && i.status === 'menunggu').length
      localStorage.setItem('spendly_verification_list', JSON.stringify(updated))
      localStorage.setItem('spendly_payment_count', String(remaining))
      window.dispatchEvent(new Event('storage'))
      return updated
    })
    setToastMessage(`Data pembayaran gagal Unit ${unit} berhasil dihapus dari daftar.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Setelah admin memverifikasi: tagihan penghuni jadi Lunas, masuk riwayat, status unit diperbarui
  useEffect(() => {
    const todo = list.filter((i: any) => i.status === 'terverifikasi' && i.verifiedAt && !i.applied)
    if (todo.length === 0) return
    try {
      const today = new Date().toLocaleDateString('en-CA')
      let payHistory: any[] = readStorage<any[]>(STORAGE_KEYS.PAYMENT_HISTORY, getInitialPaymentHistory() as any[])
      const billsRaw = localStorage.getItem('spendly_resident_bills')
      let bills: any[] = billsRaw ? JSON.parse(billsRaw) : []

      todo.forEach((item: any) => {
        if (Array.isArray(item.billIds) && item.billIds.length > 0) {
          bills = bills.map((b: any) => (item.billIds.includes(b.id) ? { ...b, status: 'paid' } : b))
        }
        const hid = 'pay-' + item.id
        if (!payHistory.some((h: any) => h.id === hid)) {
          payHistory = [
            {
              id: hid,
              period_label: item.period || BASE_PERIOD_LABEL,
              amount: item.amount,
              status: 'success',
              paid_at: today,
              unit: item.unit,
              owner: item.owner,
              bank: item.bank,
              bankName: item.bankName,
              rincian: item.rincian,
            },
            ...payHistory,
          ]
        }
      })

      const ids = new Set(todo.map((i: any) => i.id))
      const marked = list.map((i: any) => (ids.has(i.id) ? { ...i, applied: true } : i))
      localStorage.setItem('spendly_verification_list', JSON.stringify(marked))
      localStorage.setItem(STORAGE_KEYS.PAYMENT_HISTORY, JSON.stringify(payHistory))
      if (billsRaw) localStorage.setItem('spendly_resident_bills', JSON.stringify(bills))
      setList(marked)

      todo.forEach((item: any) => {
        const stillOpen =
          item.unit === 'A-12/05' && bills.some((b: any) => b.status === 'unpaid' || b.status === 'pending')
        if (!stillOpen) updateUnitStatusInStorage(item.unit, 'lunas')
      })
      window.dispatchEvent(new Event('storage'))
    } catch {}
  }, [list])

  const periodList = list.filter(
    (item: any) => !item.awaitingPayment && (periodFilter === 'semua' || periodOf(item) === periodFilter)
  )
  const filteredList = periodList.filter((item) => {
    if (activeTab === 'semua') return true
    return item.status === activeTab
  })

  const countMenunggu = periodList.filter((item) => item.status === 'menunggu').length
  const countGagal = periodList.filter((item) => item.status === 'gagal').length

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {detailRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setDetailRow(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-base text-gray-900">Detail Pembayaran</h3>
                <p className="text-[11px] text-gray-500">{'Unit ' + detailRow.unit + ' • ' + detailRow.owner}</p>
              </div>
              <button
                onClick={() => setDetailRow(null)}
                className="p-1.5 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Waktu pembayaran</span>
                <span className="font-semibold text-gray-800">{detailRow.time}</span>
              </div>
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Metode pembayaran</span>
                <span className="font-semibold text-gray-800">
                  {detailRow.bankName || detailRow.bank + ' Virtual Account'}
                </span>
              </div>
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Periode tagihan</span>
                <span className="font-semibold text-gray-800">{detailRow.period || '-'}</span>
              </div>
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Jatuh tempo</span>
                <span className="font-semibold text-gray-800">
                  {detailRow.dueDate
                    ? new Date(detailRow.dueDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    : '-'}
                </span>
              </div>
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Status</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                  Terverifikasi
                </span>
              </div>
              <div className="bg-cream-50 border border-cream-200 rounded-xl p-3">
                <span className="text-gray-400 block mb-0.5">Diverifikasi pada</span>
                <span className="font-semibold text-gray-800">{detailRow.verifiedAt || '-'}</span>
              </div>
            </div>

            {Array.isArray(detailRow.rincian) && detailRow.rincian.length > 0 ? (
              <div className="border border-cream-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-cream-50 text-gray-400 font-semibold text-left">
                      <th className="py-2 px-3">Komponen</th>
                      <th className="py-2 px-3">Keterangan</th>
                      <th className="py-2 px-3 text-right">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {detailRow.rincian.map((r: any, i: number) => (
                      <tr key={i}>
                        <td className="py-2 px-3 font-semibold text-gray-800">{r.label}</td>
                        <td className="py-2 px-3 text-gray-500">{r.note}</td>
                        <td className="py-2 px-3 text-right font-semibold text-gray-900">{formatRupiah(r.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-[11px] text-gray-500 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Rincian per komponen tidak tersimpan untuk transaksi ini (data contoh atau dibuat sebelum fitur rincian).
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-cream-200">
              <span className="text-xs text-gray-500">Total pembayaran</span>
              <span className="text-lg font-bold text-gray-900">{formatRupiah(detailRow.amount)}</span>
            </div>
          </div>
        </div>
      )}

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
        <div className="text-xs font-semibold text-gray-600 bg-white border border-cream-300 pl-3.5 pr-2 py-1 rounded-xl flex items-center gap-2">
          <span>Periode:</span>
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="bg-transparent font-bold text-gray-900 focus:outline-none py-1 cursor-pointer"
          >
            <option value="semua">Semua periode</option>
            {periodChoices.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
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
                <th className="py-3.5 px-4">Detail</th>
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
                  <td className="py-3.5 px-4">
                    {row.status === 'terverifikasi' ? (
                      <button
                        onClick={() => setDetailRow(row)}
                        className="px-3 py-1 border border-cream-300 hover:bg-cream-100 text-gray-700 rounded-lg font-semibold text-[11px] transition-colors"
                      >
                        Lihat detail
                      </button>
                    ) : (
                      <span className="text-gray-300">-</span>
                    )}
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
                        <button
                          onClick={() => handleDeleteFailed(row.id, row.unit)}
                          className="px-2.5 py-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-semibold text-[11px] transition-colors inline-flex items-center gap-1 active:scale-95"
                          title="Hapus jika pembayaran sudah berhasil"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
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
          Menampilkan {filteredList.length} dari {periodList.length} transaksi
        </div>
      </div>
    </div>
  )
}
