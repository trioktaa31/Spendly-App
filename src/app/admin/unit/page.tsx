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
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { dummyUnits, AdminUnitItem } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

export default function DataUnitPage() {
  const [units, setUnits] = useState<AdminUnitItem[]>(dummyUnits)
  const [searchQuery, setSearchQuery] = useState('')
  const [towerFilter, setTowerFilter] = useState('Semua')

  // Modals
  const [selectedUnit, setSelectedUnit] = useState<AdminUnitItem | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // New unit form state
  const [newUnitNum, setNewUnitNum] = useState('')
  const [newTower, setNewTower] = useState('Tower A')
  const [newOwner, setNewOwner] = useState('')
  const [newType, setNewType] = useState('2 Kamar · 54 m²')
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
  }

  const filteredUnits = units.filter((u) => {
    const matchesSearch =
      u.unit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.owner.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTower = towerFilter === 'Semua' || u.tower === towerFilter

    return matchesSearch && matchesTower
  })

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
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
            Belum bayar
          </span>
        )
      case 'menunggu':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
            Menunggu verifikasi
          </span>
        )
      case 'menunggak':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800">
            Menunggak
          </span>
        )
    }
  }

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Data Unit &amp; Pemilik</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Daftar seluruh unit dan pemilik yang terdaftar di Veloura Residence.
        </p>
      </div>

      {/* Filter and Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari unit atau nama pemilik..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-cream-300 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
            />
          </div>

          {/* Tower Filter */}
          <div className="flex items-center gap-2">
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

        {/* Add Unit Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" /> Tambah Unit
        </button>
      </div>

      {/* Units Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 bg-cream-50/50 text-gray-400 font-semibold">
                <th className="py-3.5 px-5">Unit</th>
                <th className="py-3.5 px-4">Pemilik</th>
                <th className="py-3.5 px-4">Tipe &amp; Luas</th>
                <th className="py-3.5 px-4">Kontak</th>
                <th className="py-3.5 px-4">Status Tagihan</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filteredUnits.map((u) => (
                <tr key={u.id} className="hover:bg-cream-50/70 transition-colors">
                  <td className="py-3.5 px-5 font-bold text-gray-900">{u.unit}</td>
                  <td className="py-3.5 px-4 font-medium text-gray-800">{u.owner}</td>
                  <td className="py-3.5 px-4 text-gray-500">{u.type}</td>
                  <td className="py-3.5 px-4 text-gray-500 font-mono">{u.contact}</td>
                  <td className="py-3.5 px-4">{getStatusBadge(u.status)}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => setSelectedUnit(u)}
                      className="px-3 py-1 bg-white border border-cream-300 rounded-lg text-gray-700 hover:bg-cream-100 font-semibold text-[11px] transition-colors"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 border-t border-cream-200 flex items-center justify-between text-xs text-gray-500">
          <span>Menampilkan 1-{filteredUnits.length} dari 150 unit</span>
          <div className="flex items-center gap-1">
            <button className="p-1 rounded-lg border border-cream-300 hover:bg-cream-50 disabled:opacity-40" disabled>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#8B6914] text-white font-bold text-xs">
              1
            </span>
            <span className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-cream-100 cursor-pointer text-xs">
              2
            </span>
            <button className="p-1 rounded-lg border border-cream-300 hover:bg-cream-50">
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
                  <p className="text-xs text-gray-500">{selectedUnit.tower} · {selectedUnit.type}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs bg-cream-50/70 p-4 rounded-2xl border border-cream-200 mb-5">
                <div className="flex justify-between">
                  <span className="text-gray-400">Nama Pemilik</span>
                  <span className="font-bold text-gray-800">{selectedUnit.owner}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Nomor WhatsApp</span>
                  <span className="font-mono text-gray-700">{selectedUnit.contact}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Luas Unit</span>
                  <span className="font-semibold text-gray-700">{selectedUnit.area} m²</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Tarif IPL Bulanan</span>
                  <span className="font-bold text-[#8B6914]">{formatRupiah(selectedUnit.iplAmount)}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-cream-200">
                  <span className="text-gray-400">Status Pembayaran Nov 2026</span>
                  <span>{getStatusBadge(selectedUnit.status)}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => alert(`Mengirim pesan WhatsApp pengingat ke ${selectedUnit.contact}`)}
                  className="flex-1 py-2.5 bg-[#8B6914] text-white text-xs font-semibold rounded-xl hover:bg-[#A88642] transition-colors"
                >
                  Kirim Pengingat WA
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
                    placeholder="Nama lengkap penghuni/pemilik"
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
                      <option value="Studio · 28 m²">Studio · 28 m²</option>
                      <option value="1 Kamar · 36 m²">1 Kamar · 36 m²</option>
                      <option value="2 Kamar · 54 m²">2 Kamar · 54 m²</option>
                      <option value="3 Kamar · 78 m²">3 Kamar · 78 m²</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-600 block mb-1">Nomor Kontak (WA)</label>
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
