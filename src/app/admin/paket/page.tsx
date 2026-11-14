'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Package,
  Utensils,
  Bike,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  X,
  AlertCircle,
} from 'lucide-react'
import { dummyUnits } from '@/lib/dummy-admin-data'

interface AdminPackageItem {
  id: string
  unit: string
  owner: string
  type: 'gofood' | 'shopeefood' | 'grabfood' | 'paket'
  sender: string
  trackingNumber: string | null
  time: string
  notes: string
  status: 'di_lobby' | 'sudah_diambil'
}

const initialPackages: AdminPackageItem[] = [
  {
    id: 'p-1',
    unit: 'A-12/05',
    owner: 'Okta',
    type: 'gofood',
    sender: "McDonald's Sudirman",
    trackingNumber: null,
    time: '14:15 WIB',
    notes: 'Driver menunggu di lobby utama Tower A',
    status: 'di_lobby',
  },
  {
    id: 'p-2',
    unit: 'B-03/11',
    owner: 'Rina Wulandari',
    type: 'paket',
    sender: 'Tokopedia (Elektronik Store)',
    trackingNumber: 'JNE8899221144',
    time: '13:30 WIB',
    notes: 'Paket kardus sedang, disimpan di rak A2',
    status: 'di_lobby',
  },
  {
    id: 'p-3',
    unit: 'C-08/02',
    owner: 'Dimas Pratama',
    type: 'shopeefood',
    sender: 'Kopi Kenangan Tower B',
    trackingNumber: null,
    time: '12:45 WIB',
    notes: 'Titip di meja security lobby',
    status: 'di_lobby',
  },
  {
    id: 'p-4',
    unit: 'A-05/07',
    owner: 'Siti Rahma',
    type: 'paket',
    sender: 'Shopee Official Store',
    trackingNumber: 'SPX09988112',
    time: '10:10 WIB',
    notes: 'Paket amplop dokumen penting',
    status: 'sudah_diambil',
  },
]

export default function AdminKelolaPaketPage() {
  const [packages, setPackages] = useState<AdminPackageItem[]>(initialPackages)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'di_lobby' | 'sudah_diambil'>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // New package form state
  const [selectedUnit, setSelectedUnit] = useState(dummyUnits[0].unit)
  const [type, setType] = useState<'gofood' | 'shopeefood' | 'paket'>('gofood')
  const [sender, setSender] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [notes, setNotes] = useState('Disimpan di meja concierge lobby')

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!sender) return

    const unitInfo = dummyUnits.find((u) => u.unit === selectedUnit)
    const newPkg: AdminPackageItem = {
      id: `p-${Date.now()}`,
      unit: selectedUnit,
      owner: unitInfo?.owner || 'Penghuni',
      type,
      sender,
      trackingNumber: trackingNumber || null,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      notes,
      status: 'di_lobby',
    }

    setPackages([newPkg, ...packages])
    setIsModalOpen(false)
    setSender('')
    setTrackingNumber('')
    setNotes('Disimpan di meja concierge lobby')

    setToastMessage(`Paket untuk Unit ${selectedUnit} (${unitInfo?.owner}) berhasil dicatat dan notifikasi terkirim ke penghuni!`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleMarkPickedUp = (id: string, unit: string) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'sudah_diambil' as const } : p))
    )
    setToastMessage(`Status kiriman Unit ${unit} diperbarui menjadi Sudah Diambil.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const filteredPackages = packages.filter((p) => {
    const matchesSearch =
      p.unit.toLowerCase().includes(search.toLowerCase()) ||
      p.owner.toLowerCase().includes(search.toLowerCase()) ||
      p.sender.toLowerCase().includes(search.toLowerCase())

    if (!matchesSearch) return false
    if (filterType === 'di_lobby') return p.status === 'di_lobby'
    if (filterType === 'sudah_diambil') return p.status === 'sudah_diambil'
    return true
  })

  const countInLobby = packages.filter((p) => p.status === 'di_lobby').length
  const countFood = packages.filter(
    (p) => ['gofood', 'shopeefood', 'grabfood'].includes(p.type) && p.status === 'di_lobby'
  ).length

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Kelola Paket &amp; Concierge</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Catat kiriman barang dan pesanan makanan yang tiba di lobby untuk memberi notifikasi ke penghuni
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white rounded-xl text-xs font-semibold hover:shadow-lg transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" /> Catat Kiriman Masuk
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Kiriman di Lobby</span>
          <p className="text-2xl font-bold text-gray-900">{countInLobby} Barang</p>
          <p className="text-xs text-amber-700 font-medium mt-1">Menunggu diambil penghuni</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <span className="text-xs font-semibold text-emerald-800 block mb-1">Makanan Siap Santap</span>
          <p className="text-2xl font-bold text-emerald-800">{countFood} Pesanan</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Driver sudah di lobby</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">Total Kiriman Hari Ini</span>
          <p className="text-2xl font-bold text-gray-900">{packages.length} Kiriman</p>
          <p className="text-xs text-gray-400 mt-1">Tercatat oleh security dan concierge</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
          {[
            { id: 'all', label: 'Semua Kiriman' },
            { id: 'di_lobby', label: `Menunggu di Lobby (${countInLobby})` },
            { id: 'sudah_diambil', label: 'Sudah Selesai Diambil' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterType === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari unit, nama, atau kurir..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-cream-300 rounded-xl text-xs text-gray-800 focus:outline-none"
          />
        </div>
      </div>

      {/* Package Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 bg-cream-50/50 text-gray-400 font-semibold">
                <th className="py-3.5 px-5">Unit &amp; Pemilik</th>
                <th className="py-3.5 px-4">Jenis Kiriman</th>
                <th className="py-3.5 px-4">Pengirim / Toko</th>
                <th className="py-3.5 px-4">Waktu Tiba</th>
                <th className="py-3.5 px-4">Lokasi &amp; Catatan</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi Concierge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filteredPackages.map((p) => {
                const isDiLobby = p.status === 'di_lobby'
                return (
                  <tr key={p.id} className="hover:bg-cream-50/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-gray-900">{p.unit}</p>
                      <p className="text-[11px] text-gray-500">{p.owner}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                          p.type === 'gofood'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.type === 'shopeefood'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {p.type === 'gofood' && <Utensils className="w-3 h-3" />}
                        {p.type === 'shopeefood' && <Bike className="w-3 h-3" />}
                        {p.type === 'paket' && <Package className="w-3 h-3" />}
                        {p.type === 'gofood' ? 'GoFood' : p.type === 'shopeefood' ? 'ShopeeFood' : 'Paket Ekspedisi'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-medium text-gray-800">{p.sender}</p>
                      {p.trackingNumber && (
                        <p className="text-[11px] font-mono text-gray-400">Resi: {p.trackingNumber}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-gray-500 font-medium">{p.time}</td>

                    <td className="py-3.5 px-4 text-gray-600 max-w-xs">{p.notes}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isDiLobby
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {isDiLobby ? 'Di Lobby' : 'Sudah Diambil'}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      {isDiLobby ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => alert(`Pengingat WhatsApp terkirim ke penghuni Unit ${p.unit} (${p.owner})`)}
                            className="px-2.5 py-1 bg-white border border-cream-300 rounded-lg text-gray-600 hover:bg-cream-100 font-semibold text-[11px]"
                          >
                            Kirim WA
                          </button>
                          <button
                            onClick={() => handleMarkPickedUp(p.id, p.unit)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] shadow-sm transition-colors"
                          >
                            Sudah Diambil
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-[11px]">Selesai</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL INPUT KIRIMAN BARU */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-cream-300"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-5 top-5 p-2 rounded-full hover:bg-cream-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-gray-900 mb-1">Catat Kiriman Masuk</h3>
              <p className="text-xs text-gray-500 mb-4">
                Catat barang atau pesanan makanan yang baru tiba di lobby untuk mengabari warga
              </p>

              <form onSubmit={handleAddPackage} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-semibold text-gray-700 block mb-1">Tujuan Unit &amp; Pemilik</label>
                  <select
                    value={selectedUnit}
                    onChange={(e) => setSelectedUnit(e.target.value)}
                    className="w-full p-2.5 bg-white border border-cream-300 rounded-xl font-medium"
                  >
                    {dummyUnits.map((u) => (
                      <option key={u.id} value={u.unit}>
                        {u.unit} - {u.owner} ({u.tower})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 block mb-1">Jenis Kiriman</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'gofood', label: 'GoFood' },
                      { id: 'shopeefood', label: 'ShopeeFood' },
                      { id: 'paket', label: 'Paket Kurir' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setType(t.id as any)}
                        className={`p-2.5 rounded-xl font-semibold border transition-all ${
                          type === t.id
                            ? 'border-[#8B6914] bg-[#FDF8F0] text-[#8B6914]'
                            : 'border-cream-300 text-gray-600 bg-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 block mb-1">
                    Nama Pengirim / Toko / Restoran
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kopi Kenangan / Tokopedia / J&T"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    required
                    className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                  />
                </div>

                {type === 'paket' && (
                  <div>
                    <label className="font-semibold text-gray-700 block mb-1">
                      Nomor Resi (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: JNE00998811"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full p-2.5 bg-white border border-cream-300 rounded-xl font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="font-semibold text-gray-700 block mb-1">
                    Lokasi Simpan / Catatan Petugas
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Disimpan di meja lobby Tower A"
                    className="w-full p-2.5 bg-white border border-cream-300 rounded-xl"
                  />
                </div>

                <div className="flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2.5 border border-cream-300 rounded-xl text-gray-600 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#8B6914] text-white rounded-xl font-semibold hover:bg-[#A88642]"
                  >
                    Simpan &amp; Notifikasikan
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
