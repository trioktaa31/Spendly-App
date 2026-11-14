'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Filter,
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
  MessageSquare,
} from 'lucide-react'
import { dummyUnits, AdminUnitItem } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function DataUnitPage() {
  const [units, setUnits] = useState<AdminUnitItem[]>(dummyUnits)
  const [searchQuery, setSearchQuery] = useState('')
  const [towerFilter, setTowerFilter] = useState('Semua')
  const [statusTab, setStatusTab] = useState<'all' | 'belum_bayar' | 'menunggak' | 'menunggu' | 'lunas'>('all')

  // Modals & Toasts
  const [selectedUnit, setSelectedUnit] = useState<AdminUnitItem | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // New unit form state
  const [newUnitNum, setNewUnitNum] = useState('')
  const [newTower, setNewTower] = useState('Tower A')
  const [newOwner, setNewOwner] = useState('')
  const [newType, setNewType] = useState('2 Kamar, 54 m²')
  const [newArea, setNewArea] = useState('54')
  const [newContact, setNewContact] = useState('')

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUnitNum || !newOwner) return

    const newUnit: AdminUnitItem = {
      id: `u-${Date.now()}`,
      unit: `${newTower.replace('Tower ', '')}-${newUnitNum}`,
      tower: newTower,
      owner: newOwner,
      type: newType,
      area: Number(newArea),
      contact: newContact || '0812-0000-0000',
      status: 'belum_bayar',
      iplAmount: Number(newArea) * 25000,
      airMeterAwal: 1000,
      airMeterAkhir: 1000,
      listrikMeterAwal: 5000,
      listrikMeterAkhir: 5000,
    }

    setUnits([newUnit, ...units])
    setIsAddModalOpen(false)
    setNewUnitNum('')
    setNewOwner('')
    setNewContact('')
    setToastMessage(`Unit ${newUnit.unit} atas nama ${newOwner} berhasil didaftarkan.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleSendReminder = (unit: AdminUnitItem) => {
    setToastMessage(`Pesan WhatsApp peringatan tagihan berhasil dikirimkan ke nomor ${unit.contact} (${unit.owner}).`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleMarkPaid = (id: string, unitName: string) => {
    setUnits((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'lunas' as const } : u))
    )
    setToastMessage(`Unit ${unitName} berhasil ditandai LUNAS secara manual.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const filteredUnits = units.filter((u) => {
    const matchesSearch =
      u.unit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.owner.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTower = towerFilter === 'Semua' || u.tower === towerFilter

    const matchesStatus = statusTab === 'all' || u.status === statusTab

    return matchesSearch && matchesTower && matchesStatus
  })

  const countBelumBayar = units.filter((u) => u.status === 'belum_bayar').length
  const countMenunggak = units.filter((u) => u.status === 'menunggak').length
  const countLunas = units.filter((u) => u.status === 'lunas').length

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
            <AlertTriangle className="w-3 h-3" /> Nunggak 3 Bulan
          </span>
        )
    }
  }

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Data Unit &amp; Pemilik</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Daftar seluruh unit hunian, nama pemilik, dan status pelunasan tagihan bulanan
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" /> Tambah Unit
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

      {/* WARNING ALERT STATUS PEMBAYARAN */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-300 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0 font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-amber-950">Monitoring Tagihan Belum Lunas</h4>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Unit yang memiliki tanda peringatan merah (menunggak) atau kuning (belum bayar) dapat langsung dikirimi pengingat WhatsApp dari tabel di bawah.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-800">
            {countMenunggak} Unit Kritis
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800">
            {countBelumBayar} Belum Bayar
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
            {countLunas} Lunas
          </span>
        </div>
      </div>

      {/* Status Filter Tabs & Tower Dropdown */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
          {[
            { id: 'all', label: `Semua Unit (${units.length})` },
            { id: 'belum_bayar', label: `Belum Bayar (${countBelumBayar})` },
            { id: 'menunggak', label: `Menunggak Kritis (${countMenunggak})` },
            { id: 'lunas', label: `Sudah Lunas (${countLunas})` },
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
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari unit atau nama..."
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
                <th className="py-3.5 px-4">Pemilik</th>
                <th className="py-3.5 px-4">Tipe Hunian</th>
                <th className="py-3.5 px-4">Kontak WA</th>
                <th className="py-3.5 px-4">Status Tagihan</th>
                <th className="py-3.5 px-5 text-right">Tindakan Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filteredUnits.map((u) => {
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
                    <td className="py-3.5 px-5 font-bold text-gray-900">
                      {u.unit}
                      <span className="block text-[11px] font-normal text-gray-400">{u.tower}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-800">{u.owner}</td>
                    <td className="py-3.5 px-4 text-gray-500">{u.type}</td>
                    <td className="py-3.5 px-4 text-gray-600 font-mono">{u.contact}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(u.status)}</td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isOverdue && (
                          <button
                            onClick={() => handleSendReminder(u)}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-sm"
                            title="Kirim Peringatan WA"
                          >
                            <Send className="w-3 h-3" /> Tagih WA
                          </button>
                        )}

                        {isOverdue && (
                          <button
                            onClick={() => handleMarkPaid(u.id, u.unit)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] transition-colors"
                            title="Tandai Lunas Manual"
                          >
                            Set Lunas
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedUnit(u)}
                          className="px-3 py-1 bg-white border border-cream-300 rounded-lg text-gray-700 hover:bg-cream-100 font-semibold text-[11px] transition-colors"
                        >
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 border-t border-cream-200 flex items-center justify-between text-xs text-gray-500">
          <span>Menampilkan {filteredUnits.length} dari total unit</span>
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

      {/* MODAL: DETAIL UNIT */}
      <AnimatePresence>
        {selectedUnit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-cream-300"
            >
              <button
                onClick={() => setSelectedUnit(null)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-cream-100 flex items-center justify-center text-[#8B6914] font-bold">
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Unit {selectedUnit.unit}</h3>
                  <p className="text-xs text-gray-500">{selectedUnit.tower}, {selectedUnit.type}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs bg-cream-50/70 p-4 rounded-2xl border border-cream-200 mb-5">
                <div className="flex justify-between">
                  <span className="text-gray-400">Nama Pemilik</span>
                  <span className="font-bold text-gray-800">{selectedUnit.owner}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Nomor Kontak WhatsApp</span>
                  <span className="font-mono text-gray-700">{selectedUnit.contact}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Luas Hunian</span>
                  <span className="font-semibold text-gray-700">{selectedUnit.area} m²</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Iuran IPL Bulanan</span>
                  <span className="font-bold text-[#8B6914]">{formatRupiah(selectedUnit.iplAmount)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-cream-200">
                  <span className="text-gray-400">Status Bulan November 2026</span>
                  <span>{getStatusBadge(selectedUnit.status)}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    handleSendReminder(selectedUnit)
                    setSelectedUnit(null)
                  }}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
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

      {/* MODAL: TAMBAH UNIT */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-cream-300"
            >
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-gray-900 mb-1">Tambah Unit Baru</h3>
              <p className="text-xs text-gray-400 mb-4">Daftarkan unit hunian dan pemilik baru</p>

              <form onSubmit={handleAddUnit} className="space-y-3 text-xs">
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

                <div>
                  <label className="font-semibold text-gray-600 block mb-1">Nama Pemilik</label>
                  <input
                    type="text"
                    placeholder="Nama lengkap penghuni"
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    required
                    className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-gray-600 block mb-1">Tipe Unit</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value)}
                      className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                    >
                      <option value="Studio, 28 m²">Studio, 28 m²</option>
                      <option value="1 Kamar, 36 m²">1 Kamar, 36 m²</option>
                      <option value="2 Kamar, 54 m²">2 Kamar, 54 m²</option>
                      <option value="3 Kamar, 78 m²">3 Kamar, 78 m²</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-600 block mb-1">Nomor WhatsApp</label>
                    <input
                      type="text"
                      placeholder="0812-xxxx-xxxx"
                      value={newContact}
                      onChange={(e) => setNewContact(e.target.value)}
                      className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                    />
                  </div>
                </div>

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
                    className="flex-1 py-2.5 bg-[#8B6914] text-white rounded-xl font-semibold hover:bg-[#A88642]"
                  >
                    Simpan Unit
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
