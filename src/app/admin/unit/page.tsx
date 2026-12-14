'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Building,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  Home,
  Key,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Layers,
  Info,
} from 'lucide-react'
import {
  dummyUnits,
  AdminUnitItem,
  OccupancyType,
  TenantPartyInfo,
} from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'
import {
  STORAGE_KEYS,
  RESIDENT_DEMO_UNIT,
  readStorage,
  writeStorage,
  getInitialUnits,
  getInitialResidentBills,
  getInitialPaymentHistory,
} from '@/lib/sync-storage'

export default function DataUnitPage() {
  const [units, setUnits] = useState<AdminUnitItem[]>(dummyUnits)
  const [searchQuery, setSearchQuery] = useState('')
  const [towerFilter, setTowerFilter] = useState('Semua')
  const [statusTab, setStatusTab] = useState<'all' | 'belum_bayar' | 'menunggak' | 'menunggu' | 'lunas'>('all')
  const [occupancyFilter, setOccupancyFilter] = useState<'all' | OccupancyType>('all')

  // Modals & Toasts
  const [selectedUnit, setSelectedUnit] = useState<AdminUnitItem | null>(null)
  const [modalTab, setModalTab] = useState<'kepenghunian' | 'tagihan'>('kepenghunian')
  const [editParking, setEditParking] = useState('')
  const [editCards, setEditCards] = useState(2)
  const [editNotes, setEditNotes] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const loadUnits = () => {
    const loaded = readStorage<AdminUnitItem[]>(STORAGE_KEYS.UNITS, getInitialUnits())
    setUnits(loaded)
  }

  useEffect(() => {
    loadUnits()
    window.addEventListener('storage', loadUnits)
    window.addEventListener('focus', loadUnits)
    return () => {
      window.removeEventListener('storage', loadUnits)
      window.removeEventListener('focus', loadUnits)
    }
  }, [])

  useEffect(() => {
    if (selectedUnit) {
      setEditParking(selectedUnit.parkingSlot || '')
      setEditCards(selectedUnit.accessCardCount)
      setEditNotes(selectedUnit.conciergeNotes || '')
    }
  }, [selectedUnit])

  // New unit form state
  const [newUnitNum, setNewUnitNum] = useState('')
  const [newTower, setNewTower] = useState('Tower A')
  const [newOwner, setNewOwner] = useState('')
  const [newOwnerNik, setNewOwnerNik] = useState('')
  const [newType, setNewType] = useState('2 Kamar, 54 m²')
  const [newArea, setNewArea] = useState('54')
  const [newContact, setNewContact] = useState('')
  
  // Occupancy form state (Hanya Pemilik vs Pihak 2)
  const [newOccupancyType, setNewOccupancyType] = useState<OccupancyType>('pemilik')
  const [newParty2Name, setNewParty2Name] = useState('')
  const [newParty2Phone, setNewParty2Phone] = useState('')
  const [newParty2Nik, setNewParty2Nik] = useState('')
  const [newParty2Period, setNewParty2Period] = useState('')
  const [newParty2Permit, setNewParty2Permit] = useState(true)
  
  const [newResponsible, setNewResponsible] = useState<'Pihak 1 (Pemilik)' | 'Pihak 2 (Penyewa)'>('Pihak 1 (Pemilik)')
  const [newAccessCards, setNewAccessCards] = useState('2')
  const [newParkingSlot, setNewParkingSlot] = useState('')
  const [newVehicleType, setNewVehicleType] = useState<'' | 'mobil' | 'motor'>('')
  const [newPlate, setNewPlate] = useState('')
  const [newConciergeNotes, setNewConciergeNotes] = useState('')

  const vehicleOf = (u: AdminUnitItem) => {
    const base = dummyUnits.find((d) => d.id === u.id)
    const plate = u.plateNumber !== undefined ? u.plateNumber : base?.plateNumber || ''
    const type = u.vehicleType !== undefined ? u.vehicleType : base?.vehicleType
    return { plate, type }
  }

  const [plateEditUnit, setPlateEditUnit] = useState<AdminUnitItem | null>(null)
  const [plateEditType, setPlateEditType] = useState<'' | 'mobil' | 'motor'>('')
  const [plateEditValue, setPlateEditValue] = useState('')

  const openPlateEditor = (u: AdminUnitItem) => {
    const v = vehicleOf(u)
    setPlateEditUnit(u)
    setPlateEditType(v.plate ? (v.type === 'motor' ? 'motor' : 'mobil') : '')
    setPlateEditValue(v.plate)
  }

  const savePlate = () => {
    if (!plateEditUnit) return
    const plate = plateEditType ? plateEditValue.trim().toUpperCase() : ''
    const updated = units.map((u) =>
      u.id === plateEditUnit.id
        ? { ...u, vehicleType: plateEditType || undefined, plateNumber: plate }
        : u
    )
    setUnits(updated)
    writeStorage(STORAGE_KEYS.UNITS, updated)
    setToastMessage(
      plate
        ? 'Kendaraan Unit ' + plateEditUnit.unit + ' disimpan: ' + plate + '.'
        : 'Data kendaraan Unit ' + plateEditUnit.unit + ' dikosongkan.'
    )
    setTimeout(() => setToastMessage(null), 3500)
    setPlateEditUnit(null)
  }

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUnitNum || !newOwner) return

    let currentOccupant = newOwner
    let currentPhone = newContact || '0812-0000-0000'
    let p2Data: TenantPartyInfo | undefined = undefined

    if (newOccupancyType === 'sewa_pihak_2') {
      currentOccupant = newParty2Name || 'Penyewa Pihak 2'
      currentPhone = newParty2Phone || currentPhone
      p2Data = {
        name: newParty2Name,
        phone: newParty2Phone,
        nik: newParty2Nik,
        leasePeriod: newParty2Period || '1 Tahun (2026)',
        hasPermit: newParty2Permit,
        notes: 'Penyewa pihak ke-2 terdaftar di sistem pengelola.',
      }
    }

    const newUnit: AdminUnitItem = {
      id: `u-${Date.now()}`,
      unit: `${newTower.replace('Tower ', '')}-${newUnitNum}`,
      tower: newTower,
      owner: newOwner,
      type: newType,
      area: Number(newArea),
      contact: currentPhone,
      status: 'belum_bayar',
      iplAmount: Number(newArea) * 25000,
      airMeterAwal: 1000,
      airMeterAkhir: 1000,
      listrikMeterAwal: 5000,
      listrikMeterAkhir: 5000,

      occupancyType: newOccupancyType,
      occupantName: currentOccupant,
      occupantPhone: currentPhone,
      party1: {
        name: newOwner,
        phone: newContact,
        nik: newOwnerNik || '3170000000000000',
      },
      party2: p2Data,
      billResponsibleParty: newResponsible,
      accessCardCount: Number(newAccessCards) || 1,
      parkingSlot: newParkingSlot || '-',
      vehicleType: newVehicleType || undefined,
      plateNumber: newVehicleType ? newPlate.trim().toUpperCase() : undefined,
      conciergeNotes: newConciergeNotes || 'Data unit terdaftar baru.',
    }

    const updated = [newUnit, ...units]
    setUnits(updated)
    writeStorage(STORAGE_KEYS.UNITS, updated)
    setIsAddModalOpen(false)
    resetAddForm()
    setToastMessage(`Unit ${newUnit.unit} berhasil didaftarkan (${newOccupancyType === 'pemilik' ? 'Dihuni Pemilik' : 'Disewa Pihak 2'}).`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const resetAddForm = () => {
    setNewUnitNum('')
    setNewOwner('')
    setNewOwnerNik('')
    setNewContact('')
    setNewOccupancyType('pemilik')
    setNewParty2Name('')
    setNewParty2Phone('')
    setNewParty2Nik('')
    setNewParty2Period('')
    setNewParkingSlot('')
    setNewVehicleType('')
    setNewPlate('')
    setNewConciergeNotes('')
  }

  const handleSendReminderTarget = (name: string, phone: string, role: string) => {
    setToastMessage(`Pesan WhatsApp peringatan tagihan berhasil dikirimkan ke ${name} (${role}) di nomor ${phone}.`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleMarkPaid = (id: string, unitName: string) => {
    setUnits((prev) => {
      const updated = prev.map((u) => (u.id === id ? { ...u, status: 'lunas' as const } : u))
      writeStorage(STORAGE_KEYS.UNITS, updated)
      const remainingUnpaid = updated.filter((u) => u.status === 'belum_bayar' || u.status === 'menunggak').length
      if (remainingUnpaid === 0) {
        localStorage.setItem('spendly_unpaid_count', '0')
        window.dispatchEvent(new Event('storage'))
      }
      return updated
    })
    setToastMessage(`Unit ${unitName} berhasil ditandai LUNAS secara manual.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleMarkAllPaid = () => {
    setUnits((prev) => {
      const updated = prev.map((u) => ({ ...u, status: 'lunas' as const }))
      writeStorage(STORAGE_KEYS.UNITS, updated)
      return updated
    })
    localStorage.setItem('spendly_unpaid_count', '0')
    window.dispatchEvent(new Event('storage'))
    setToastMessage('Seluruh unit berhasil ditandai Lunas! Lampu penunggak di dashboard otomatis dinonaktifkan.')
    setTimeout(() => setToastMessage(null), 3500)
  }

  const filteredUnits = units.filter((u) => {
    const matchesSearch =
      u.unit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.occupantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.party2?.name && u.party2.name.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesTower = towerFilter === 'Semua' || u.tower === towerFilter
    const matchesStatus = statusTab === 'all' || u.status === statusTab
    const matchesOccupancy = occupancyFilter === 'all' || u.occupancyType === occupancyFilter

    return matchesSearch && matchesTower && matchesStatus && matchesOccupancy
  })

  const countBelumBayar = units.filter((u) => u.status === 'belum_bayar').length
  const countMenunggak = units.filter((u) => u.status === 'menunggak').length
  const countLunas = units.filter((u) => u.status === 'lunas').length

  const countPemilik = units.filter((u) => u.occupancyType === 'pemilik').length
  const countPihak2 = units.filter((u) => u.occupancyType === 'sewa_pihak_2').length

  const getStatusBadge = (status: AdminUnitItem['status']) => {
    switch (status) {
      case 'lunas':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
            Lunas
          </span>
        )
      case 'belum_bayar':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 flex items-center gap-1 w-fit">
            <AlertCircle className="w-3 h-3" /> Belum bayar
          </span>
        )
      case 'menunggu':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
            Menunggu konfirmasi
          </span>
        )
      case 'menunggak':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800 flex items-center gap-1 w-fit">
            <AlertTriangle className="w-3 h-3" /> Menunggak
          </span>
        )
    }
  }

  const getOccupancyBadge = (type: OccupancyType) => {
    switch (type) {
      case 'pemilik':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
            <Home className="w-2.5 h-2.5" /> Dihuni Pemilik
          </span>
        )
      case 'sewa_pihak_2':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1 w-fit">
            <Key className="w-2.5 h-2.5" /> Disewa Pihak 2
          </span>
        )
    }
  }

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {plateEditUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900">{'Kendaraan Unit ' + plateEditUnit.unit}</h3>
              <button
                onClick={() => setPlateEditUnit(null)}
                className="p-1.5 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-gray-500">{'Penghuni: ' + plateEditUnit.occupantName}</p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-600 block mb-1">Jenis kendaraan</label>
                <select
                  value={plateEditType}
                  onChange={(e) => setPlateEditType(e.target.value as '' | 'mobil' | 'motor')}
                  className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                >
                  <option value="">Tidak ada</option>
                  <option value="mobil">Mobil</option>
                  <option value="motor">Motor</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-gray-600 block mb-1">Plat nomor</label>
                <input
                  type="text"
                  placeholder="Contoh: B 1234 ABC"
                  value={plateEditValue}
                  disabled={!plateEditType}
                  onChange={(e) => setPlateEditValue(e.target.value)}
                  className="w-full p-2.5 bg-white border border-cream-300 rounded-xl disabled:opacity-50"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPlateEditUnit(null)}
                className="px-4 py-2 rounded-xl border border-cream-300 text-xs font-semibold text-gray-600"
              >
                Batal
              </button>
              <button
                onClick={savePlate}
                className="px-4 py-2 rounded-xl bg-[#8B6914] hover:bg-[#A88642] text-white text-xs font-semibold"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Data Unit &amp; Kepenghunian</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Daftar pemilik sah (Pihak 1), penyewa (Pihak 2), serta status tagihan utilitas apartemen
          </p>
        </div>

        <button
          onClick={() => {
            resetAddForm()
            setIsAddModalOpen(true)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" /> Tambah Unit &amp; Penghuni
        </button>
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

      {/* STATISTIK OKUPANSI (HANYA PEMILIK & PIHAK 2) & STATUS TAGIHAN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Banner 1: Okupansi Pemilik vs Pihak 2 */}
        <div className="p-4 rounded-2xl bg-white border border-cream-300 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-[#8B6914]/10 text-[#8B6914] flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-gray-900">Klasifikasi Penghuni Apartemen</h4>
              <p className="text-[11px] text-gray-500">Filter berdasarkan status tinggal unit (Pemilik vs Pihak 2)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-cream-100">
            <button
              onClick={() => setOccupancyFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                occupancyFilter === 'all'
                  ? 'bg-gray-900 text-white shadow-xs'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              Semua ({units.length})
            </button>
            <button
              onClick={() => setOccupancyFilter('pemilik')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                occupancyFilter === 'pemilik'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <Home className="w-3.5 h-3.5" /> Dihuni Pemilik ({countPemilik})
            </button>
            <button
              onClick={() => setOccupancyFilter('sewa_pihak_2')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                occupancyFilter === 'sewa_pihak_2'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
              }`}
            >
              <Key className="w-3.5 h-3.5" /> Disewa Pihak 2 ({countPihak2})
            </button>
          </div>
        </div>

        {/* Banner 2: Warning Alert Monitoring Tagihan */}
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-300 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-amber-950">Monitoring Pelunasan &amp; Tagihan</h4>
              <p className="text-[11px] text-amber-900/80">Kirim peringatan WA langsung ke penanggung jawab unit</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs font-semibold pt-2 border-t border-amber-200/50">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-800">
                {countMenunggak} Kritis
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800">
                {countBelumBayar} Belum Bayar
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
                {countLunas} Lunas
              </span>
            </div>
            {(countMenunggak > 0 || countBelumBayar > 0) && (
              <button
                onClick={handleMarkAllPaid}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition-all shadow-xs"
              >
                Tandai Semua Lunas
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        {/* Status Tagihan Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
          {[
            { id: 'all', label: `Semua Tagihan` },
            { id: 'belum_bayar', label: `Belum Bayar (${countBelumBayar})` },
            { id: 'menunggak', label: `Menunggak (${countMenunggak})` },
            { id: 'lunas', label: `Lunas (${countLunas})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Tower Filter */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari unit, pemilik, penyewa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-cream-300 rounded-xl text-xs text-gray-800 focus:outline-none"
            />
          </div>

          <select
            value={towerFilter}
            onChange={(e) => setTowerFilter(e.target.value)}
            className="bg-white border border-cream-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none"
          >
            <option value="Semua">Tower: Semua</option>
            <option value="Tower A">Tower A</option>
            <option value="Tower B">Tower B</option>
            <option value="Tower C">Tower C</option>
            <option value="Tower D">Tower D</option>
          </select>
        </div>
      </div>

      {/* Units Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 bg-cream-50/50 text-gray-400 font-semibold">
                <th className="py-3.5 px-5">Unit</th>
                <th className="py-3.5 px-4">Pemilik Sah (Pihak 1)</th>
                <th className="py-3.5 px-4">Status &amp; Penghuni Riil</th>
                <th className="py-3.5 px-4">Tipe &amp; Luas</th>
                <th className="py-3.5 px-4">Kendaraan</th>
                <th className="py-3.5 px-4">Kontak Aktif</th>
                <th className="py-3.5 px-4">Status Tagihan</th>
                <th className="py-3.5 px-5 text-right">Tindakan Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-400">
                    Tidak ada unit yang cocok dengan kriteria pencarian atau filter.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((u) => {
                  const isOverdue = u.status === 'belum_bayar' || u.status === 'menunggak'

                  return (
                    <tr
                      key={u.id}
                      className={`transition-colors ${
                        u.status === 'menunggak'
                          ? 'bg-red-50/40 hover:bg-red-50/70'
                          : u.status === 'belum_bayar'
                          ? 'bg-amber-50/30 hover:bg-amber-50/60'
                          : 'hover:bg-cream-50/60'
                      }`}
                    >
                      {/* Unit Number & Tower */}
                      <td className="py-3.5 px-5 font-bold text-gray-900">
                        {u.unit}
                        <span className="block text-[11px] font-normal text-gray-400">{u.tower}</span>
                      </td>

                      {/* Pemilik Sah (Pihak 1) */}
                      <td className="py-3.5 px-4 font-semibold text-gray-800">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span>{u.owner}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 block pl-5 font-normal">
                          Pemilik Asli
                        </span>
                      </td>

                      {/* Status Okupansi & Penghuni Riil (Pihak 2 jika sewa) */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {getOccupancyBadge(u.occupancyType)}
                          <div className="text-[11px] text-gray-700 font-medium flex items-center gap-1">
                            <span>Penghuni:</span>
                            <span className="font-semibold text-gray-900">{u.occupantName}</span>
                          </div>
                        </div>
                      </td>

                      {/* Tipe & Luas */}
                      <td className="py-3.5 px-4 text-gray-500">
                        {u.type}
                      </td>

                      {/* Kendaraan */}
                      <td className="py-3.5 px-4 text-gray-600">
                        {(() => {
                          const v = vehicleOf(u)
                          return (
                            <div>
                              {v.plate ? (
                                <>
                                  <span className="font-semibold text-gray-800">
                                    {v.type === 'motor' ? 'Motor' : 'Mobil'}
                                  </span>
                                  <span className="block text-[11px] font-mono text-gray-500">{v.plate}</span>
                                </>
                              ) : (
                                <span className="text-gray-300">-</span>
                              )}
                              <button
                                onClick={() => openPlateEditor(u)}
                                className="block mt-1 text-[10px] font-semibold text-[#8B6914] hover:underline"
                              >
                                {v.plate ? 'Ubah' : '+ Tambah plat'}
                              </button>
                            </div>
                          )
                        })()}
                      </td>

                      {/* Kontak WhatsApp Aktif */}
                      <td className="py-3.5 px-4 text-gray-600 font-mono text-[11px]">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-emerald-600" />
                          <span>{u.occupantPhone}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 block">
                          PJ: {u.billResponsibleParty}
                        </span>
                      </td>

                      {/* Status Tagihan */}
                      <td className="py-3.5 px-4">{getStatusBadge(u.status)}</td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isOverdue && (
                            <button
                              onClick={() => handleSendReminderTarget(u.occupantName, u.occupantPhone, u.occupancyType === 'pemilik' ? 'Pemilik' : 'Penyewa Pihak 2')}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-sm active:scale-95"
                              title="Kirim Tagihan WA"
                            >
                              <Send className="w-3 h-3" /> Tagih WA
                            </button>
                          )}

                          {isOverdue && (
                            <button
                              onClick={() => handleMarkPaid(u.id, u.unit)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] transition-colors active:scale-95"
                              title="Tandai Lunas Manual"
                            >
                              Set Lunas
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setSelectedUnit(u)
                              setModalTab('kepenghunian')
                            }}
                            className="px-3 py-1 bg-white border border-cream-300 rounded-lg text-gray-700 hover:bg-cream-100 font-semibold text-[11px] transition-colors"
                          >
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="p-4 border-t border-cream-200 flex items-center justify-between text-xs text-gray-500">
          <span>Menampilkan {filteredUnits.length} dari {units.length} total unit</span>
          <div className="flex items-center gap-1">
            <button className="p-1 rounded-lg border border-cream-300 hover:bg-cream-50 disabled:opacity-40" disabled>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#8B6914] text-white font-bold text-xs">
              1
            </span>
            <button className="p-1 rounded-lg border border-cream-300 hover:bg-cream-50" disabled>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: DETAIL UNIT & STRUKTUR KEPENGHUNIAN (PIHAK 1 & PIHAK 2) */}
      <AnimatePresence>
        {selectedUnit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl relative border border-cream-300 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setSelectedUnit(null)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header Modal */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-cream-100 flex items-center justify-center text-[#8B6914] font-bold">
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-gray-900">Unit {selectedUnit.unit}</h3>
                    {getOccupancyBadge(selectedUnit.occupancyType)}
                  </div>
                  <p className="text-xs text-gray-500">{selectedUnit.tower}, {selectedUnit.type} ({selectedUnit.area} m²)</p>
                </div>
              </div>

              {/* Tabs Switcher di Modal */}
              <div className="flex gap-2 mb-4 border-b border-cream-200 pb-2 text-xs font-semibold">
                <button
                  onClick={() => setModalTab('kepenghunian')}
                  className={`pb-1 px-2 border-b-2 transition-all ${
                    modalTab === 'kepenghunian'
                      ? 'border-[#8B6914] text-[#8B6914]'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                  }`}
                >
                  Informasi Pemilik &amp; Penyewa
                </button>
                <button
                  onClick={() => setModalTab('tagihan')}
                  className={`pb-1 px-2 border-b-2 transition-all ${
                    modalTab === 'tagihan'
                      ? 'border-[#8B6914] text-[#8B6914]'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                  }`}
                >
                  Operasional &amp; Tagihan Unit
                </button>
              </div>

              {modalTab === 'kepenghunian' ? (
                <div className="space-y-4">
                  {/* Struktur Pihak 1 & Pihak 2 */}
                  <div className="p-4 rounded-2xl bg-cream-50/80 border border-cream-200 space-y-3">
                    {/* Step 1: Pihak 1 (Pemilik Sah) */}
                    <div className="p-3.5 rounded-xl bg-white border border-cream-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center justify-center">
                            1
                          </span>
                          <span className="font-bold text-xs text-gray-900">Pihak Pertama (Pemilik Sah)</span>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Sertifikat Hak Milik
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 text-gray-600">
                        <div>
                          <span className="text-[10px] text-gray-400 block">Nama Pemilik:</span>
                          <strong className="text-gray-800">{selectedUnit.party1.name}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block">WhatsApp Pemilik:</span>
                          <span className="font-mono text-gray-700">{selectedUnit.party1.phone}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block">Nomor NIK / KTP:</span>
                          <span className="font-mono text-gray-700">{selectedUnit.party1.nik}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block">Tindakan:</span>
                          <button
                            onClick={() => handleSendReminderTarget(selectedUnit.party1.name, selectedUnit.party1.phone, 'Pemilik Unit')}
                            className="text-[#8B6914] hover:underline font-semibold text-[11px] flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> Chat WA Pemilik
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Pihak 2 (Penyewa Utama) jika disewakan */}
                    {selectedUnit.party2 ? (
                      <>
                        <div className="flex justify-center my-0.5">
                          <span className="text-xs text-[#8B6914] font-bold flex items-center gap-1">
                            ↓ Disewakan ke Pihak ke-2
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-white border border-blue-200 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold flex items-center justify-center">
                                2
                              </span>
                              <span className="font-bold text-xs text-gray-900">Pihak Kedua (Penyewa Utama)</span>
                            </div>
                            {selectedUnit.party2.hasPermit ? (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Izin Pengelola Ada
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
                                <ShieldAlert className="w-3 h-3" /> Tanpa Laporan Resmi
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 text-gray-600">
                            <div>
                              <span className="text-[10px] text-gray-400 block">Nama Penyewa:</span>
                              <strong className="text-gray-800">{selectedUnit.party2.name}</strong>
                            </div>
                            <div>
                              <span className="text-[10px] text-gray-400 block">WhatsApp Penyewa:</span>
                              <span className="font-mono text-gray-700">{selectedUnit.party2.phone}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-gray-400 block">Periode Kontrak:</span>
                              <span className="text-gray-800 font-medium">{selectedUnit.party2.leasePeriod || '-'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-gray-400 block">Tindakan:</span>
                              <button
                                onClick={() => handleSendReminderTarget(selectedUnit.party2!.name, selectedUnit.party2!.phone, 'Penyewa Pihak 2')}
                                className="text-blue-700 hover:underline font-semibold text-[11px] flex items-center gap-1"
                              >
                                <Send className="w-3 h-3" /> Chat WA Penyewa
                              </button>
                            </div>
                          </div>
                          {selectedUnit.party2.notes && (
                            <p className="text-[11px] text-gray-500 bg-cream-50 p-2 rounded-lg border border-cream-200 mt-2">
                              <strong>Catatan:</strong> {selectedUnit.party2.notes}
                            </p>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="p-3 bg-white rounded-xl border border-cream-200 text-center text-xs text-gray-500">
                        Unit ini ditempati sendiri oleh pemilik langsung (tidak disewakan).
                      </div>
                    )}
                  </div>

                  {/* Ringkasan Concierge Notes */}
                  {selectedUnit.conciergeNotes && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong>Catatan Pengelola / Concierge:</strong> {selectedUnit.conciergeNotes}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Tab Tagihan & Operasional */
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs bg-cream-50 p-4 rounded-2xl border border-cream-200">
                    <div>
                      <span className="text-gray-400 block">Penanggung Jawab Tagihan</span>
                      <strong className="text-gray-900 text-sm">{selectedUnit.billResponsibleParty}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Status Bulan Ini</span>
                      <div className="mt-0.5">{getStatusBadge(selectedUnit.status)}</div>
                    </div>
                    <div className="pt-2 border-t border-cream-200">
                      <span className="text-gray-400 block">Iuran IPL Bulanan</span>
                      <strong className="text-[#8B6914] text-sm">{formatRupiah(selectedUnit.iplAmount)}</strong>
                    </div>
                    <div className="pt-2 border-t border-cream-200">
                      <span className="text-gray-400 block">Kartu Akses Terdaftar</span>
                      <strong className="text-gray-800 text-sm">{selectedUnit.accessCardCount} Kartu</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Slot Parkir Terdaftar</span>
                      <strong className="text-gray-800">{selectedUnit.parkingSlot || 'Tidak ada'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Meteran Terakhir</span>
                      <span className="text-gray-600">Air: {selectedUnit.airMeterAkhir} m³ | Listrik: {selectedUnit.listrikMeterAkhir} kWh</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Buttons */}
              <div className="flex gap-2 pt-4 border-t border-cream-200 mt-4">
                <button
                  onClick={() => {
                    handleSendReminderTarget(selectedUnit.occupantName, selectedUnit.occupantPhone, 'Penghuni Unit')
                    setSelectedUnit(null)
                  }}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" /> Kirim Tagihan WhatsApp
                </button>
                <button
                  onClick={() => setSelectedUnit(null)}
                  className="py-2.5 px-4 border border-cream-300 text-gray-600 text-xs font-semibold rounded-xl hover:bg-cream-100"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: TAMBAH UNIT (HANYA PEMILIK & PIHAK 2) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-cream-300 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-gray-900 mb-1">Tambah Unit &amp; Penghuni</h3>
              <p className="text-xs text-gray-400 mb-4">
                Daftarkan unit hunian, pemilik sah (Pihak 1), atau penyewa (Pihak 2)
              </p>

              <form onSubmit={handleAddUnit} className="space-y-4 text-xs">
                {/* 1. DATA UNIT */}
                <div className="p-3.5 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-3">
                  <h4 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#8B6914]" /> Informasi Fisik Unit
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Tower</label>
                      <select
                        value={newTower}
                        onChange={(e) => setNewTower(e.target.value)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      >
                        <option value="Tower A">Tower A</option>
                        <option value="Tower B">Tower B</option>
                        <option value="Tower C">Tower C</option>
                        <option value="Tower D">Tower D</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Nomor Unit</label>
                      <input
                        type="text"
                        placeholder="Contoh: 15/02"
                        value={newUnitNum}
                        onChange={(e) => setNewUnitNum(e.target.value)}
                        required
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Tipe Hunian</label>
                      <select
                        value={newType}
                        onChange={(e) => {
                          setNewType(e.target.value)
                          if (e.target.value.includes('28')) setNewArea('28')
                          if (e.target.value.includes('36')) setNewArea('36')
                          if (e.target.value.includes('54')) setNewArea('54')
                          if (e.target.value.includes('78')) setNewArea('78')
                        }}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      >
                        <option value="Studio, 28 m²">Studio, 28 m²</option>
                        <option value="1 Kamar, 36 m²">1 Kamar, 36 m²</option>
                        <option value="2 Kamar, 54 m²">2 Kamar, 54 m²</option>
                        <option value="3 Kamar, 78 m²">3 Kamar, 78 m²</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Luas (m²)</label>
                      <input
                        type="number"
                        value={newArea}
                        onChange={(e) => setNewArea(e.target.value)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. DATA PEMILIK SAH (PIHAK 1) */}
                <div className="p-3.5 rounded-2xl bg-white border border-cream-300 space-y-3">
                  <h4 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" /> Pihak Pertama (Pemilik Sah Sertifikat)
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Nama Pemilik Asli</label>
                      <input
                        type="text"
                        placeholder="Nama sesuai KTP"
                        value={newOwner}
                        onChange={(e) => setNewOwner(e.target.value)}
                        required
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">WhatsApp Pemilik</label>
                      <input
                        type="text"
                        placeholder="0812-xxxx-xxxx"
                        value={newContact}
                        onChange={(e) => setNewContact(e.target.value)}
                        required
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-600 block mb-1">Nomor NIK / KTP Pemilik</label>
                    <input
                      type="text"
                      placeholder="16 Digit NIK"
                      value={newOwnerNik}
                      onChange={(e) => setNewOwnerNik(e.target.value)}
                      className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                    />
                  </div>
                </div>

                {/* 3. PILIHAN STATUS KEPENGHUNIAN (HANYA PEMILIK VS PIHAK 2) */}
                <div className="p-3.5 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-3">
                  <label className="font-bold text-gray-800 block">
                    Status Kepenghunian Unit
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewOccupancyType('pemilik')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        newOccupancyType === 'pemilik'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                          : 'bg-white border-cream-300 text-gray-600 hover:bg-cream-100'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        <Home className="w-4 h-4 text-emerald-600" /> Dihuni Pemilik
                      </div>
                      <p className="text-[10px] text-gray-500">Pihak 1 tinggal langsung di unit</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewOccupancyType('sewa_pihak_2')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        newOccupancyType === 'sewa_pihak_2'
                          ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                          : 'bg-white border-cream-300 text-gray-600 hover:bg-cream-100'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        <Key className="w-4 h-4 text-blue-600" /> Disewa Pihak 2
                      </div>
                      <p className="text-[10px] text-gray-500">Disewakan ke penyewa utama</p>
                    </button>
                  </div>
                </div>

                {/* FORM KONDISIONAL: PIHAK 2 (PENYEWA UTAMA) */}
                {newOccupancyType === 'sewa_pihak_2' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-blue-600" /> Data Pihak Kedua (Penyewa Utama)
                      </h4>
                      <label className="flex items-center gap-1.5 text-[11px] text-blue-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newParty2Permit}
                          onChange={(e) => setNewParty2Permit(e.target.checked)}
                          className="rounded text-blue-600"
                        />
                        <span>Ada Izin Sewa Resmi Pengelola</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-gray-600 block mb-1">Nama Penyewa (Pihak 2)</label>
                        <input
                          type="text"
                          placeholder="Nama lengkap penyewa"
                          value={newParty2Name}
                          onChange={(e) => setNewParty2Name(e.target.value)}
                          required
                          className="w-full p-2.5 bg-white border border-blue-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-gray-600 block mb-1">WhatsApp Penyewa</label>
                        <input
                          type="text"
                          placeholder="0811-xxxx-xxxx"
                          value={newParty2Phone}
                          onChange={(e) => setNewParty2Phone(e.target.value)}
                          required
                          className="w-full p-2.5 bg-white border border-blue-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-gray-600 block mb-1">Masa Sewa / Kontrak</label>
                        <input
                          type="text"
                          placeholder="Contoh: Jan 2026 - Des 2026"
                          value={newParty2Period}
                          onChange={(e) => setNewParty2Period(e.target.value)}
                          className="w-full p-2.5 bg-white border border-blue-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-gray-600 block mb-1">NIK / Identitas Penyewa</label>
                        <input
                          type="text"
                          placeholder="No. KTP / Paspor"
                          value={newParty2Nik}
                          onChange={(e) => setNewParty2Nik(e.target.value)}
                          className="w-full p-2.5 bg-white border border-blue-200 rounded-xl"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. PENANGGUNG JAWAB & FASILITAS */}
                <div className="p-3.5 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-3">
                  <h4 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#8B6914]" /> Penanggung Jawab &amp; Fasilitas
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">PJ Tagihan</label>
                      <select
                        value={newResponsible}
                        onChange={(e) => setNewResponsible(e.target.value as any)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      >
                        <option value="Pihak 1 (Pemilik)">Pihak 1 (Pemilik)</option>
                        <option value="Pihak 2 (Penyewa)">Pihak 2 (Penyewa)</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Jumlah Kartu Akses</label>
                      <input
                        type="number"
                        value={newAccessCards}
                        onChange={(e) => setNewAccessCards(e.target.value)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Slot Parkir (Opsional)</label>
                      <input
                        type="text"
                        placeholder="Contoh: B1-12"
                        value={newParkingSlot}
                        onChange={(e) => setNewParkingSlot(e.target.value)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Kendaraan (Opsional)</label>
                      <select
                        value={newVehicleType}
                        onChange={(e) => setNewVehicleType(e.target.value as '' | 'mobil' | 'motor')}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                      >
                        <option value="">Tidak ada</option>
                        <option value="mobil">Mobil</option>
                        <option value="motor">Motor</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600 block mb-1">Plat Nomor</label>
                      <input
                        type="text"
                        placeholder="Contoh: B 1234 ABC"
                        value={newPlate}
                        disabled={!newVehicleType}
                        onChange={(e) => setNewPlate(e.target.value)}
                        className="w-full p-2.5 bg-white border border-cream-300 rounded-xl disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-gray-600 block mb-1">Catatan Khusus Pengelola / Concierge</label>
                    <textarea
                      rows={2}
                      placeholder="Informasi untuk security, receptionist, atau finance..."
                      value={newConciergeNotes}
                      onChange={(e) => setNewConciergeNotes(e.target.value)}
                      className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                    />
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-2.5 border border-cream-300 rounded-xl text-gray-600 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#8B6914] text-white rounded-xl font-semibold hover:bg-[#A88642] shadow-sm active:scale-95"
                  >
                    Simpan Unit &amp; Penghuni
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
