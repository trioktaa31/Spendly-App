'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Receipt,
  Droplets,
  Zap,
  Building,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  Calendar,
} from 'lucide-react'
import { dummyUnits, dummyVerificationList } from '@/lib/dummy-admin-data'
import { useEffect } from 'react'
import { STORAGE_KEYS, formatNowWIB, getAllPeriods, addPeriodAfterLatest } from '@/lib/sync-storage'
import { formatRupiah } from '@/lib/utils'

const PERIOD_OPTIONS = [
  { label: 'Oktober 2026', month: 10, year: 2026 },
  { label: 'November 2026', month: 11, year: 2026 },
  { label: 'Desember 2026', month: 12, year: 2026 },
  { label: 'Januari 2027', month: 1, year: 2027 },
  { label: 'Februari 2027', month: 2, year: 2027 },
  { label: 'Maret 2027', month: 3, year: 2027 },
]

export default function KelolaTagihanPage() {
  const [selectedUnitId, setSelectedUnitId] = useState(dummyUnits[0].id)
  const [selectedPeriod, setSelectedPeriod] = useState('November 2026')
  const [unitsList, setUnitsList] = useState<any[]>(dummyUnits)
  useEffect(() => {
    const loadUnits = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.UNITS)
        if (!raw) return
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) setUnitsList(parsed)
      } catch {}
    }
    loadUnits()
    window.addEventListener('storage', loadUnits)
    window.addEventListener('focus', loadUnits)
    return () => {
      window.removeEventListener('storage', loadUnits)
      window.removeEventListener('focus', loadUnits)
    }
  }, [])
  const currentUnit = unitsList.find((u: any) => u.id === selectedUnitId) || unitsList[0]
  const [periodOptions, setPeriodOptions] = useState(PERIOD_OPTIONS)
  useEffect(() => {
    setPeriodOptions(getAllPeriods())
  }, [])
  const activePeriodObj = periodOptions.find((p) => p.label === selectedPeriod) || PERIOD_OPTIONS[1]

  // Form states
  const [airAwal, setAirAwal] = useState<number>(currentUnit.airMeterAwal)
  const [airAkhir, setAirAkhir] = useState<number>(currentUnit.airMeterAkhir)
  const [listrikAwal, setListrikAwal] = useState<number>(currentUnit.listrikMeterAwal)
  const [listrikAkhir, setListrikAkhir] = useState<number>(currentUnit.listrikMeterAkhir)
  const [luasUnit, setLuasUnit] = useState<number>(currentUnit.area)
  const [tarifIPL, setTarifIPL] = useState<number>(25000)
  const [includeParkir, setIncludeParkir] = useState(true)
  const [jenisKendaraan, setJenisKendaraan] = useState<'mobil' | 'motor'>('mobil')
  const [platNomor, setPlatNomor] = useState('B 1234 OKT')
  const [vehicleSig, setVehicleSig] = useState('')
  useEffect(() => {
    const u: any = unitsList.find((x: any) => x.id === selectedUnitId)
    if (!u) return
    const base: any = dummyUnits.find((d) => d.id === u.id)
    const plate: string = u.plateNumber !== undefined ? u.plateNumber : base?.plateNumber || ''
    const type = u.vehicleType !== undefined ? u.vehicleType : base?.vehicleType
    const sig = selectedUnitId + '|' + plate + '|' + (type || '')
    if (sig === vehicleSig) return
    setVehicleSig(sig)
    setPlatNomor(plate)
    setJenisKendaraan(type === 'motor' ? 'motor' : 'mobil')
    setIncludeParkir(plate.trim() !== '')
  }, [unitsList, selectedUnitId, vehicleSig])
  const TARIF_PARKIR: Record<'mobil' | 'motor', number> = { mobil: 150000, motor: 50000 }

  const [notification, setNotification] = useState<string | null>(null)

  // Calculations
  const pemakaianAir = Math.max(0, airAkhir - airAwal)
  const pemakaianListrik = Math.max(0, listrikAkhir - listrikAwal)

  const biayaIPL = luasUnit * tarifIPL
  const biayaAir = pemakaianAir * 27083 // approx Rp 487.500 for 18 m³
  const biayaListrik = pemakaianListrik * 2451 // approx Rp 1.010.000 for 412 kWh
  const biayaParkir = includeParkir ? TARIF_PARKIR[jenisKendaraan] : 0
  const totalTagihan = biayaIPL + biayaAir + biayaListrik + biayaParkir

  const handleUnitChange = (id: string) => {
    setSelectedUnitId(id)
    const unit = unitsList.find((u: any) => u.id === id)
    if (unit) {
      setAirAwal(unit.airMeterAwal)
      setAirAkhir(unit.airMeterAkhir)
      setListrikAwal(unit.listrikMeterAwal)
      setListrikAkhir(unit.listrikMeterAkhir)
      setLuasUnit(unit.area)
    }
  }

  const handleAddPeriod = () => {
    const next = addPeriodAfterLatest()
    setPeriodOptions(getAllPeriods())
    setSelectedPeriod(next.label)
  }

  const handlePublish = () => {
    const padMonth = String(activePeriodObj.month).padStart(2, '0')
    const dueDate = `${activePeriodObj.year}-${padMonth}-20`

    // Buat data tagihan riil yang akan langsung masuk ke portal penghuni (Okta - Unit A-12/05)
    const newBills: any[] = [
      {
        id: `bill-ipl-${Date.now()}`,
        bill_type: 'ipl',
        amount: biayaIPL,
        period_month: activePeriodObj.month,
        period_year: activePeriodObj.year,
        usage_amount: null,
        usage_unit: null,
        due_date: dueDate,
        status: 'unpaid',
        label: `Tagihan IPL (${selectedPeriod})`,
        description: `Periode ${selectedPeriod} (${luasUnit} m²)`,
      },
      {
        id: `bill-air-${Date.now()}`,
        bill_type: 'air',
        amount: biayaAir,
        period_month: activePeriodObj.month,
        period_year: activePeriodObj.year,
        usage_amount: pemakaianAir,
        usage_unit: 'm³',
        due_date: dueDate,
        status: 'unpaid',
        label: `Tagihan Air (${selectedPeriod})`,
        description: `Pemakaian ${pemakaianAir} m³ (Meter: ${airAwal} - ${airAkhir})`,
        lastMonthUsage: 16,
        lastMonthAmount: 435000,
      },
      {
        id: `bill-listrik-${Date.now()}`,
        bill_type: 'listrik',
        amount: biayaListrik,
        period_month: activePeriodObj.month,
        period_year: activePeriodObj.year,
        usage_amount: pemakaianListrik,
        usage_unit: 'kWh',
        due_date: dueDate,
        status: 'unpaid',
        label: `Tagihan Listrik (${selectedPeriod})`,
        description: `Pemakaian ${pemakaianListrik} kWh (Meter: ${listrikAwal} - ${listrikAkhir})`,
        lastMonthUsage: 395,
        lastMonthAmount: 965000,
      },
    ]

    if (includeParkir) {
      newBills.push({
        id: 'bill-parkir-' + Date.now(),
        bill_type: 'parkir',
        amount: biayaParkir,
        period_month: activePeriodObj.month,
        period_year: activePeriodObj.year,
        usage_amount: 1,
        usage_unit: jenisKendaraan === 'mobil' ? 'Mobil' : 'Motor',
        due_date: dueDate,
        status: 'unpaid',
        label: 'Tagihan Parkir (' + selectedPeriod + ')',
        description: '1 ' + (jenisKendaraan === 'mobil' ? 'Mobil' : 'Motor') + ' Berlangganan (' + (platNomor.trim() || '-') + ')',
      })
    }

    localStorage.setItem('spendly_resident_bills', JSON.stringify(newBills))
    localStorage.setItem('spendly_resident_bill_period', selectedPeriod)
    localStorage.setItem('spendly_resident_published_time', new Date().toLocaleTimeString('id-ID'))

    // 1. Masukkan ke antrean Verifikasi Pembayaran (status: menunggu)
    try {
      const savedVerif = localStorage.getItem('spendly_verification_list')
      const currentVerif = savedVerif ? JSON.parse(savedVerif) : dummyVerificationList
      const newVerifItem = {
        id: `v-${Date.now()}`,
        time: formatNowWIB(),
        unit: currentUnit.unit,
        owner: currentUnit.owner,
        bank: 'VA Tagihan',
        bankName: 'Virtual Account (tagihan diterbitkan pengelola)',
        awaitingPayment: currentUnit.unit === 'A-12/05',
        period: selectedPeriod,
        dueDate: dueDate,
        rincian: [
          { label: 'IPL', amount: biayaIPL, note: luasUnit + ' m² x Rp' + tarifIPL.toLocaleString('id-ID') + '/m²' },
          { label: 'Air', amount: biayaAir, note: pemakaianAir + ' m³ (meter ' + airAwal + ' - ' + airAkhir + ')' },
          { label: 'Listrik', amount: biayaListrik, note: pemakaianListrik + ' kWh (meter ' + listrikAwal + ' - ' + listrikAkhir + ')' },
          ...(includeParkir
            ? [{ label: 'Parkir', amount: biayaParkir, note: (jenisKendaraan === 'mobil' ? 'Mobil' : 'Motor') + ' (' + (platNomor.trim() || '-') + ')' }]
            : []),
        ],
        amount: totalTagihan,
        status: 'menunggu' as const,
      }
      const updatedVerif = [newVerifItem, ...currentVerif]
      localStorage.setItem('spendly_verification_list', JSON.stringify(updatedVerif))
      const notifCount = updatedVerif.filter(
        (v: any) => !v.awaitingPayment && (v.status === 'menunggu' || v.status === 'gagal')
      ).length
      localStorage.setItem('spendly_payment_count', String(notifCount))
    } catch {}

    // 2. Update nominal tagihan & status di Data Unit
    try {
      const savedUnits = localStorage.getItem(STORAGE_KEYS.UNITS)
      const currentUnits = savedUnits ? JSON.parse(savedUnits) : dummyUnits
      const updatedUnits = currentUnits.map((u: any) =>
        u.id === currentUnit.id || u.unit === currentUnit.unit
          ? {
              ...u,
              area: luasUnit,
              airMeterAwal: airAwal,
              airMeterAkhir: airAkhir,
              listrikMeterAwal: listrikAwal,
              listrikMeterAkhir: listrikAkhir,
              billAmount: totalTagihan,
              status: 'belum_bayar' as const,
            }
          : u
      )
      localStorage.setItem(STORAGE_KEYS.UNITS, JSON.stringify(updatedUnits))
      const unpaidTotal = updatedUnits.filter(
        (u: any) => u.status === 'belum_bayar' || u.status === 'menunggak'
      ).length
      localStorage.setItem('spendly_unpaid_count', String(unpaidTotal || 42))
    } catch {}

    // 3. Kirim notifikasi baru ke portal penghuni
    try {
      const existingRaw = localStorage.getItem('spendly_resident_notifications')
      const existing = existingRaw ? JSON.parse(existingRaw) : []
      const newNotif = {
        id: `notif-bill-${Date.now()}`,
        type: 'bill',
        title: `Tagihan ${selectedPeriod} Diterbitkan`,
        message: `Tagihan Unit ${currentUnit.unit} (${currentUnit.owner}) periode ${selectedPeriod} sebesar ${formatRupiah(
          totalTagihan
        )} telah diterbitkan oleh pengelola.`,
        period: selectedPeriod,
        amount: totalTagihan,
        unit: currentUnit.unit,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
        read: false,
      }
      localStorage.setItem('spendly_resident_notifications', JSON.stringify([newNotif, ...existing]))
    } catch {}

    window.dispatchEvent(new Event('storage'))

    setNotification(
      `Tagihan periode ${selectedPeriod} sebesar ${formatRupiah(totalTagihan)} untuk Unit ${currentUnit.unit} (${currentUnit.owner}) berhasil diterbitkan ke Portal Penghuni, masuk ke Data Unit, & tercatat di Verifikasi (Menunggu)!`
    )
    setTimeout(() => setNotification(null), 4500)
  }

  return (
    <div className="space-y-6 max-w-6xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Kelola Tagihan</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Input meter air dan listrik, lalu terbitkan tagihan ke dashboard penghuni.
        </p>
      </div>

      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-3 shadow-sm"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{notification}</span>
        </motion.div>
      )}

      {/* Progress Bar Header */}
      <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-gray-800">Progres input meter {selectedPeriod}</span>
          <span className="font-semibold text-[#8B6914]">142 dari 150 unit (95%)</span>
        </div>
        <div className="w-full h-2.5 bg-cream-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#8B6914] to-[#C4A265] rounded-full w-[95%]" />
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Input Meter Form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-5">
          <h3 className="font-bold text-sm text-gray-900">Input meter unit</h3>

          {/* Unit & Periode Bulan Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5">Pilih Unit</label>
              <select
                value={selectedUnitId}
                onChange={(e) => handleUnitChange(e.target.value)}
                className="w-full text-xs font-semibold p-3 rounded-xl border border-cream-300 bg-cream-50/50 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
              >
                {unitsList.map((u: any) => (
                  <option key={u.id} value={u.id}>
                    {u.unit} - {u.owner} ({u.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#8B6914]" /> Periode Bulan Tagihan
                <button
                  type="button"
                  onClick={handleAddPeriod}
                  className="ml-auto text-[11px] font-bold text-[#8B6914] hover:underline"
                >
                  + Tambah Bulan Baru
                </button>
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full text-xs font-semibold p-3 rounded-xl border border-cream-300 bg-cream-50/50 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
              >
                {periodOptions.map((p) => (
                  <option key={p.label} value={p.label}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tagihan Parkir */}
          <div className="rounded-xl border border-cream-300 bg-cream-50/50 p-4 space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeParkir}
                onChange={(e) => setIncludeParkir(e.target.checked)}
              />
              Sertakan tagihan parkir
            </label>
            {includeParkir && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1.5">Jenis kendaraan</label>
                  <select
                    value={jenisKendaraan}
                    onChange={(e) => setJenisKendaraan(e.target.value as 'mobil' | 'motor')}
                    className="w-full text-xs font-semibold p-3 rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
                  >
                    <option value="mobil">{'Mobil (' + formatRupiah(TARIF_PARKIR.mobil) + '/bulan)'}</option>
                    <option value="motor">{'Motor (' + formatRupiah(TARIF_PARKIR.motor) + '/bulan)'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1.5">Plat nomor (otomatis dari Data Unit)</label>
                  <input
                    type="text"
                    value={platNomor}
                    onChange={(e) => setPlatNomor(e.target.value)}
                    className="w-full text-xs font-semibold p-3 rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
                  />
                </div>
                <p className="sm:col-span-2 text-[11px] text-gray-500">
                  {'Biaya parkir ' + formatRupiah(biayaParkir) + ' ditambahkan ke total tagihan unit.'}
                </p>
              </div>
            )}
          </div>

          {/* Water Meter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-blue-600" /> Meter air awal (m³)
              </label>
              <input
                type="number"
                value={airAwal}
                onChange={(e) => setAirAwal(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-blue-600" /> Meter air akhir (m³)
              </label>
              <input
                type="number"
                value={airAkhir}
                onChange={(e) => setAirAkhir(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
          </div>

          {/* Electricity Meter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-600" /> Meter listrik awal (kWh)
              </label>
              <input
                type="number"
                value={listrikAwal}
                onChange={(e) => setListrikAwal(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-600" /> Meter listrik akhir (kWh)
              </label>
              <input
                type="number"
                value={listrikAkhir}
                onChange={(e) => setListrikAkhir(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
          </div>

          {/* Unit Size & IPL Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">Luas unit (m²)</label>
              <input
                type="number"
                value={luasUnit}
                onChange={(e) => setLuasUnit(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">
                Tarif IPL per m² (Rp)
              </label>
              <input
                type="number"
                value={tarifIPL}
                onChange={(e) => setTarifIPL(Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white"
              />
            </div>
          </div>

          {/* Auto calculation info pill */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200/70 rounded-2xl text-xs text-blue-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>
              Pemakaian terhitung: <strong>air {pemakaianAir} m³</strong> dan{' '}
              <strong>listrik {pemakaianListrik} kWh</strong> (dihitung otomatis dari meter awal dan akhir)
            </span>
          </div>
        </div>

        {/* Right: Hasil Perhitungan & Publish */}
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-gray-900 mb-4">Hasil perhitungan</h3>

            <div className="space-y-3 text-xs divide-y divide-cream-100">
              <div className="flex justify-between items-center pb-2">
                <span className="text-gray-500">IPL ({luasUnit} m²)</span>
                <span className="font-bold text-gray-800">{formatRupiah(biayaIPL)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Tagihan air</span>
                <span className="font-bold text-gray-800">{formatRupiah(biayaAir)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Tagihan listrik</span>
                <span className="font-bold text-gray-800">{formatRupiah(biayaListrik)}</span>
              </div>
              <div className="flex justify-between items-center pt-3">
                <span className="font-bold text-gray-700">Total tagihan unit</span>
                <span className="text-lg font-extrabold text-[#8B6914]">
                  {formatRupiah(totalTagihan)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-6">
            <button
              onClick={() => alert('Draf tagihan berhasil disimpan!')}
              className="w-full py-2.5 bg-cream-100 hover:bg-cream-200/80 border border-cream-300 text-gray-700 font-semibold text-xs rounded-xl transition-colors"
            >
              Simpan draf
            </button>
            <button
              onClick={handlePublish}
              className="w-full py-2.5 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white font-semibold text-xs rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Terbitkan tagihan
            </button>
            <p className="text-[11px] text-gray-400 text-center mt-2">
              Tagihan muncul di dashboard pemilik unit setelah diterbitkan
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
