'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap,
  Droplets,
  Home,
  Car,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Copy,
  CreditCard,
  Building,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  X
} from 'lucide-react'
import { dummyBills, dummyResident } from '@/lib/dummy-data'
import { formatRupiah, generateVANumber } from '@/lib/utils'

interface BillItem {
  id: string
  bill_type: 'ipl' | 'air' | 'listrik' | 'parkir'
  amount: number
  period_month: number
  period_year: number
  usage_amount: number | null
  usage_unit: string | null
  due_date: string
  status: 'unpaid' | 'paid' | 'overdue'
  label: string
  description: string
  lastMonthUsage?: number
  lastMonthAmount?: number
}

const detailedBills: BillItem[] = [
  ...dummyBills.map((b) => ({
    ...b,
    lastMonthUsage: b.bill_type === 'listrik' ? 395 : b.bill_type === 'air' ? 16 : undefined,
    lastMonthAmount: b.bill_type === 'listrik' ? 965000 : b.bill_type === 'air' ? 435000 : 1350000,
  })),
  {
    id: 'bill-004',
    bill_type: 'parkir',
    amount: 150000,
    period_month: 11,
    period_year: 2026,
    usage_amount: 1,
    usage_unit: 'Mobil (B 1234 OKT)',
    due_date: '2026-11-20',
    status: 'unpaid',
    label: 'Tagihan Parkir',
    description: '1 Mobil Berlangganan',
    lastMonthAmount: 150000,
  },
]

const bankOptions = [
  { code: '89101', name: 'BCA Virtual Account', icon: 'BCA', fee: 0 },
  { code: '88702', name: 'Mandiri Virtual Account', icon: 'MANDIRI', fee: 0 },
  { code: '90003', name: 'BNI Virtual Account', icon: 'BNI', fee: 0 },
  { code: '10004', name: 'BRI Virtual Account', icon: 'BRI', fee: 0 },
]

export default function TagihanPage() {
  const [bills, setBills] = useState<BillItem[]>(detailedBills)
  const [billPeriod, setBillPeriod] = useState('November 2026')
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null)
  
  // Sinkronisasi otomatis dari tagihan yang diterbitkan admin
  useEffect(() => {
    const syncBills = () => {
      const saved = localStorage.getItem('spendly_resident_bills')
      if (saved) {
        try {
          setBills(JSON.parse(saved))
        } catch (e) {}
      }
      const savedPeriod = localStorage.getItem('spendly_resident_bill_period')
      if (savedPeriod) setBillPeriod(savedPeriod)
    }
    syncBills()
    window.addEventListener('storage', syncBills)
    window.addEventListener('focus', syncBills)
    return () => {
      window.removeEventListener('storage', syncBills)
      window.removeEventListener('focus', syncBills)
    }
  }, [])

  // Payment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedBank, setSelectedBank] = useState(bankOptions[0])
  const [selectedBillToPay, setSelectedBillToPay] = useState<BillItem | 'ALL' | null>(null)
  const [copied, setCopied] = useState(false)
  const [isPaidSuccess, setIsPaidSuccess] = useState(false)
  const [vaSecondsLeft, setVaSecondsLeft] = useState(90)
  const [vaExpiredError, setVaExpiredError] = useState(false)
  const [vaNumber, setVaNumber] = useState('')

  useEffect(() => {
    if (!isModalOpen || isPaidSuccess) return
    if (vaSecondsLeft <= 0) return
    const timer = setInterval(() => {
      setVaSecondsLeft((prev) => {
        if (prev <= 1) {
          setVaExpiredError(true)
          try {
            const existingRaw = localStorage.getItem('spendly_resident_notifications')
            const existing = existingRaw ? JSON.parse(existingRaw) : []
            const newNotif = {
              id: `notif-va-expired-${Date.now()}`,
              type: 'bill',
              title: 'Pembayaran Gagal — VA Kedaluwarsa',
              message: `Nomor VA ${selectedBank.name} (${vaNumber}) telah melewati batas waktu 1 menit 30 detik. Silakan buat VA baru untuk membayar.`,
              unit: dummyResident.unit_number,
              time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
              read: false,
            }
            localStorage.setItem('spendly_resident_notifications', JSON.stringify([newNotif, ...existing]))
            window.dispatchEvent(new Event('storage'))
          } catch {}
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isModalOpen, isPaidSuccess, vaSecondsLeft, selectedBank.name, vaNumber])
  const [paidAmount, setPaidAmount] = useState(0)

  const unpaidBills = bills.filter((b) => b.status === 'unpaid')
  const totalAmount = unpaidBills.reduce((acc, curr) => acc + curr.amount, 0)

  const activeAmount =
    selectedBillToPay === 'ALL'
      ? totalAmount
      : selectedBillToPay
      ? selectedBillToPay.amount
      : 0

  const handleOpenPay = (bill: BillItem | 'ALL') => {
    setSelectedBillToPay(bill)
    setIsPaidSuccess(false)
    setVaNumber(generateVANumber(selectedBank.code))
    setVaSecondsLeft(90)
    setVaExpiredError(false)
    setIsModalOpen(true)
  }

  const handleRenewVA = () => {
    setVaNumber(generateVANumber(selectedBank.code))
    setVaSecondsLeft(90)
    setVaExpiredError(false)
  }

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleCopyVA = () => {
    navigator.clipboard.writeText(vaNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSimulatePayment = () => {
    if (vaSecondsLeft <= 0) {
      setVaExpiredError(true)
      try {
        const existingRaw = localStorage.getItem('spendly_resident_notifications')
        const existing = existingRaw ? JSON.parse(existingRaw) : []
        const newNotif = {
          id: `notif-va-expired-${Date.now()}`,
          type: 'bill',
          title: `Pembayaran Gagal — VA Kedaluwarsa`,
          message: `Pembayaran ${selectedBank.name} sebesar ${formatRupiah(activeAmount)} gagal karena melewati batas waktu 2 menit. Silakan buat VA baru untuk membayar.`,
          amount: activeAmount,
          unit: dummyResident.unit_number,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
          read: false,
        }
        localStorage.setItem('spendly_resident_notifications', JSON.stringify([newNotif, ...existing]))
        window.dispatchEvent(new Event('storage'))
      } catch {}
      return
    }
    let updated: BillItem[] = []
    if (selectedBillToPay === 'ALL') {
      updated = bills.map((b) => (b.status === 'unpaid' ? { ...b, status: 'pending' as any } : b))
    } else if (selectedBillToPay) {
      updated = bills.map((b) => (b.id === selectedBillToPay.id ? { ...b, status: 'pending' as any } : b))
    }
    setBills(updated)
    localStorage.setItem('spendly_resident_bills', JSON.stringify(updated))

    // Catat ke antrean verifikasi pembayaran admin untuk unit A-12/05 (Okta)
    const amountPaid = activeAmount
    setPaidAmount(amountPaid)
    const newTx = {
      id: `v-${Date.now()}`,
      time: 'Hari ini, ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      unit: 'A-12/05',
      owner: 'Okta',
      bank: selectedBank.name.split(' ')[0],
      bankName: selectedBank.name,
      billIds: (selectedBillToPay === 'ALL'
        ? bills.filter((b) => b.status === 'unpaid')
        : selectedBillToPay
        ? [selectedBillToPay]
        : []
      ).map((b) => b.id),
      period: billPeriod,
      rincian: (selectedBillToPay === 'ALL'
        ? bills.filter((b) => b.status === 'unpaid')
        : selectedBillToPay
        ? [selectedBillToPay]
        : []
      ).map((b) => ({ label: b.label, amount: b.amount, note: b.description })),
      amount: amountPaid,
      status: 'menunggu' as const,
    }
    const savedTxs = localStorage.getItem('spendly_verification_list')
    const currentTxs = savedTxs ? JSON.parse(savedTxs) : []
    const remainingUnpaid = updated.filter((b: any) => b.status === 'unpaid').length
    const cleanedTxs = currentTxs.filter(
      (t: any) =>
        !(t.awaitingPayment && t.unit === 'A-12/05' && t.period === billPeriod && remainingUnpaid === 0)
    )
    const updatedTxs = [newTx, ...cleanedTxs]
    localStorage.setItem('spendly_verification_list', JSON.stringify(updatedTxs))
    localStorage.setItem(
      'spendly_payment_count',
      String(updatedTxs.filter((t: any) => !t.awaitingPayment && (t.status === 'menunggu' || t.status === 'gagal')).length)
    )
    window.dispatchEvent(new Event('storage'))

    setIsPaidSuccess(true)
    setTimeout(() => {
      setIsModalOpen(false)
      setIsPaidSuccess(false)
    }, 2500)
  }

  const getBillIcon = (type: string) => {
    switch (type) {
      case 'listrik':
        return <Zap className="w-6 h-6 text-amber-600" />
      case 'air':
        return <Droplets className="w-6 h-6 text-blue-600" />
      case 'ipl':
        return <Home className="w-6 h-6 text-[#8B6914]" />
      case 'parkir':
        return <Car className="w-6 h-6 text-purple-600" />
      default:
        return <Building className="w-6 h-6 text-gray-600" />
    }
  }

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header Info Banner */}
      <div className="bg-gradient-to-r from-[#2C2416] via-[#43351F] to-[#251C06] text-white p-7 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-200 mb-3">
            <Clock className="w-3.5 h-3.5" />
            Jatuh Tempo: 20 {billPeriod}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">
            Tagihan Unit {dummyResident.unit_number}
          </h1>
          <p className="text-stone-300 text-sm">
            Terdapat {unpaidBills.length} tagihan aktif untuk periode {billPeriod}
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10">
          <div>
            <p className="text-xs text-stone-300">Total Tagihan Belum Dibayar</p>
            <p className="text-2xl font-bold text-amber-300">{formatRupiah(totalAmount)}</p>
          </div>
          {unpaidBills.length > 0 && (
            <button
              onClick={() => handleOpenPay('ALL')}
              className="px-5 py-2.5 bg-gradient-to-r from-[#C4A265] to-[#A88642] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-amber-900/30 transition-all text-sm whitespace-nowrap active:scale-95"
            >
              Bayar Sekaligus
            </button>
          )}
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
      </div>

      {/* Perbandingan Pemakaian Quick Glance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Listrik Comparison */}
        <div className="glass-card p-5 border-amber-200/50 bg-amber-50/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-gray-900">Pemakaian Listrik</h4>
                <p className="text-xs text-gray-500">Bulan ini vs Bulan lalu</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-100 text-red-700">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +4.3%
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-amber-100/60">
            <div>
              <span className="text-2xl font-bold text-gray-900">412</span>
              <span className="text-xs text-gray-500 ml-1">kWh (Nov)</span>
            </div>
            <div className="text-xs text-gray-500">
              Bulan lalu: <span className="font-semibold text-gray-700">395 kWh</span>
            </div>
          </div>
          <p className="text-[11px] text-amber-800/80 mt-2 bg-amber-100/50 p-2 rounded-lg">
            ⚡ Pemakaian listrik bulan ini naik 17 kWh karena peningkatan penggunaan AC.
          </p>
        </div>

        {/* Air Comparison */}
        <div className="glass-card p-5 border-blue-200/50 bg-blue-50/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-gray-900">Pemakaian Air</h4>
                <p className="text-xs text-gray-500">Bulan ini vs Bulan lalu</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-100 text-red-700">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +12.5%
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-blue-100/60">
            <div>
              <span className="text-2xl font-bold text-gray-900">18</span>
              <span className="text-xs text-gray-500 ml-1">m³ (Nov)</span>
            </div>
            <div className="text-xs text-gray-500">
              Bulan lalu: <span className="font-semibold text-gray-700">16 m³</span>
            </div>
          </div>
          <p className="text-[11px] text-blue-800/80 mt-2 bg-blue-100/50 p-2 rounded-lg">
            💧 Pemakaian air naik 2 m³ dibandingkan rata-rata 3 bulan terakhir.
          </p>
        </div>
      </div>

      {/* Bill List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-[#3B3020]">Rincian Semua Tagihan</h3>

        <div className="space-y-3">
          {bills.map((bill) => {
            const isExpanded = expandedBillId === bill.id
            const isPaid = bill.status === 'paid'
            const isPending = (bill.status as string) === 'pending'

            return (
              <div
                key={bill.id}
                className="bg-white rounded-2xl border border-cream-300/60 shadow-sm overflow-hidden transition-all duration-200 hover:border-[#C4A265]/50"
              >
                {/* Header Row */}
                <div
                  onClick={() => setExpandedBillId(isExpanded ? null : bill.id)}
                  className="p-5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-cream-100 flex items-center justify-center">
                      {getBillIcon(bill.bill_type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-base text-gray-900">{bill.label}</h4>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-700'
                              : isPending
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPaid ? 'Lunas' : isPending ? 'Menunggu Verifikasi' : 'Belum Dibayar'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{bill.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{formatRupiah(bill.amount)}</p>
                      <p className="text-[11px] text-gray-400">Jatuh tempo 20 Nov 2026</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-cream-100 flex items-center justify-center text-gray-500">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-cream-200 bg-cream-50/50 p-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs">
                        <div className="bg-white p-3.5 rounded-xl border border-cream-200">
                          <span className="text-gray-400 block mb-1">Periode Tagihan</span>
                          <span className="font-semibold text-gray-800 text-sm">November 2026</span>
                        </div>

                        {bill.usage_amount && (
                          <div className="bg-white p-3.5 rounded-xl border border-cream-200">
                            <span className="text-gray-400 block mb-1">Total Pemakaian</span>
                            <span className="font-semibold text-gray-800 text-sm">
                              {bill.usage_amount} {bill.usage_unit}
                            </span>
                          </div>
                        )}

                        <div className="bg-white p-3.5 rounded-xl border border-cream-200">
                          <span className="text-gray-400 block mb-1">Metode Tersedia</span>
                          <span className="font-semibold text-gray-800 text-sm">
                            Virtual Account (Semua Bank)
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs text-gray-500">
                          ID Tagihan: <code className="text-gray-700 font-mono">{bill.id}</code>
                        </span>

                        {!isPaid && !isPending ? (
                          <button
                            onClick={() => handleOpenPay(bill)}
                            className="px-6 py-2.5 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white text-xs font-semibold rounded-xl hover:shadow-md transition-all active:scale-95"
                          >
                            Bayar Tagihan Ini via VA
                          </button>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                            <CheckCircle2 className="w-4 h-4" /> {isPending ? 'Pembayaran diterima, menunggu verifikasi pengelola' : 'Tagihan telah terbayar'}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      {/* VIRTUAL ACCOUNT PAYMENT MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-[#E8DFC8]"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              {isPaidSuccess ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10 animate-bounce" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Pembayaran Berhasil!</h3>
                  <p className="text-sm text-gray-600 max-w-xs mx-auto">
                    Terima kasih. Pembayaran sejumlah{' '}
                    <strong className="text-gray-900">{formatRupiah(paidAmount)}</strong> telah
                    diterima dan menunggu verifikasi pengelola.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-bold text-[#8B6914] tracking-wider uppercase">
                      Pembayaran Virtual Account
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 mt-1">
                      {selectedBillToPay === 'ALL'
                        ? 'Bayar Semua Tagihan (4 Tagihan)'
                        : selectedBillToPay?.label}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Transfer tepat sesuai jumlah untuk verifikasi otomatis
                    </p>
                  </div>

                  {/* Bank Selector */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-2">
                      Pilih Bank Virtual Account
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {bankOptions.map((bank) => (
                        <button
                          key={bank.name}
                          type="button"
                          onClick={() => {
                            setSelectedBank(bank)
                            setVaNumber(generateVANumber(bank.code))
                          }}
                          className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                            selectedBank.name === bank.name
                              ? 'border-[#8B6914] bg-[#FDF8F0] ring-1 ring-[#8B6914]'
                              : 'border-cream-300 hover:border-cream-400 bg-white'
                          }`}
                        >
                          <span className="font-semibold text-gray-800">{bank.name}</span>
                          {selectedBank.name === bank.name && (
                            <span className="w-2 h-2 rounded-full bg-[#8B6914]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* VA Number Box */}
                  <div className="bg-cream-100/70 p-4 rounded-2xl border border-cream-300/70">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-500">Nomor Virtual Account</span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          vaSecondsLeft > 0
                            ? 'text-amber-800 bg-amber-100'
                            : 'text-red-700 bg-red-100'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {vaSecondsLeft > 0
                          ? `Batas Waktu: ${formatCountdown(vaSecondsLeft)}`
                          : 'VA Kedaluwarsa (00:00)'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xl md:text-2xl font-mono font-bold tracking-wider text-[#2C2416]">
                        {vaNumber}
                      </span>
                      <button
                        onClick={handleCopyVA}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-cream-300 text-xs font-semibold rounded-lg hover:bg-cream-50 transition-colors shadow-sm text-gray-700 active:scale-95"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copied ? 'Tersalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>

                  {/* Total to pay */}
                  <div className="flex justify-between items-center p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-xs text-gray-600">Total Yang Harus Dibayar</span>
                    <span className="text-xl font-bold text-[#8B6914]">
                      {formatRupiah(activeAmount)}
                    </span>
                  </div>

                  {(vaSecondsLeft === 0 || vaExpiredError) && (
                    <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 space-y-2">
                      <p className="font-bold">
                        Pembayaran Gagal: Nomor VA telah kedaluwarsa (melebihi 1 menit 30 detik).
                      </p>
                      <p className="text-[11px] text-red-600">
                        Notifikasi gagal pembayaran telah dikirim ke portal Anda. Silakan buat VA baru untuk melanjutkan.
                      </p>
                      <button
                        type="button"
                        onClick={handleRenewVA}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-[11px] transition-colors"
                      >
                        Buat VA Baru (01:30)
                      </button>
                    </div>
                  )}

                  {/* Instructions */}
                  <div className="text-[11px] text-gray-500 space-y-1.5 bg-amber-50/50 p-3.5 rounded-xl border border-amber-200/40">
                    <p className="font-semibold text-amber-900 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Petunjuk Transfer:
                    </p>
                    <ol className="list-decimal list-inside space-y-0.5 text-amber-800/90 pl-1">
                      <li>Buka m-Banking atau ATM bank pilihan Anda</li>
                      <li>Pilih menu <strong>Transfer &gt; Virtual Account</strong></li>
                      <li>Masukkan nomor VA di atas &amp; pastikan nama penerima <strong>Spendly - {dummyResident.name}</strong></li>
                      <li>Konfirmasi pembayaran tanpa biaya admin</li>
                    </ol>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-3 text-xs font-semibold border border-cream-300 rounded-xl hover:bg-cream-50 text-gray-700"
                    >
                      Tutup
                    </button>
                    <button
                      onClick={handleSimulatePayment}
                      className="flex-1 py-3 text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Simulasikan Lunas
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
