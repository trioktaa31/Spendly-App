'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Package,
  Utensils,
  Bike,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Plus,
  MapPin,
  ExternalLink,
  X,
  Sparkles,
} from 'lucide-react'
import { dummyResident } from '@/lib/dummy-data'
import { AdminPackageItem } from '@/lib/dummy-admin-data'
import {
  STORAGE_KEYS,
  RESIDENT_DEMO_UNIT,
  readStorage,
  writeStorage,
  getInitialPackages,
} from '@/lib/sync-storage'

interface PackageItem {
  id: string
  package_type: 'paket' | 'gofood' | 'shopeefood' | 'grabfood' | 'lainnya'
  sender_name: string | null
  tracking_number: string | null
  status: 'arrived' | 'picked_up'
  arrived_at: string
  timeLabel?: string
  notes: string | null
}

function mapAdminPkgToResident(p: AdminPackageItem): PackageItem {
  return {
    id: p.id,
    package_type: p.type,
    sender_name: p.sender,
    tracking_number: p.trackingNumber,
    status: p.status === 'di_lobby' ? 'arrived' : 'picked_up',
    arrived_at: p.arrived_at,
    timeLabel: p.time,
    notes: p.notes,
  }
}

export default function PaketPage() {
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [filterType, setFilterType] = useState<'all' | 'food' | 'courier' | 'picked_up'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const loadPackages = () => {
    const all = readStorage<AdminPackageItem[]>(STORAGE_KEYS.PACKAGES, getInitialPackages())
    const myPkgs = all
      .filter((p) => p.unit === RESIDENT_DEMO_UNIT)
      .map(mapAdminPkgToResident)
    setPackages(myPkgs)
  }

  useEffect(() => {
    loadPackages()
    window.addEventListener('storage', loadPackages)
    window.addEventListener('focus', loadPackages)
    return () => {
      window.removeEventListener('storage', loadPackages)
      window.removeEventListener('focus', loadPackages)
    }
  }, [])

  const handleMarkPickedUp = (id: string) => {
    const all = readStorage<AdminPackageItem[]>(STORAGE_KEYS.PACKAGES, getInitialPackages())
    const updatedAll = all.map((p) =>
      p.id === id ? { ...p, status: 'sudah_diambil' as const } : p
    )
    writeStorage(STORAGE_KEYS.PACKAGES, updatedAll)
    setPackages(updatedAll.filter((p) => p.unit === RESIDENT_DEMO_UNIT).map(mapAdminPkgToResident))
    setToastMessage('Terima kasih! Status pengambilan paket sudah dikonfirmasi ke petugas Concierge.')
    setTimeout(() => setToastMessage(null), 3500)
  }

  const filteredPackages = packages.filter((pkg) => {
    // Search
    const matchesSearch =
      (pkg.sender_name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (pkg.tracking_number?.toLowerCase().includes(searchQuery.toLowerCase()) || false)

    if (!matchesSearch) return false

    // Tabs
    if (filterType === 'food') {
      return ['gofood', 'shopeefood', 'grabfood'].includes(pkg.package_type) && pkg.status === 'arrived'
    }
    if (filterType === 'courier') {
      return pkg.package_type === 'paket' && pkg.status === 'arrived'
    }
    if (filterType === 'picked_up') {
      return pkg.status === 'picked_up'
    }
    // all: show active first
    return true
  })

  const activeFoodCount = packages.filter(
    (p) => ['gofood', 'shopeefood', 'grabfood'].includes(p.package_type) && p.status === 'arrived'
  ).length

  const activeCourierCount = packages.filter(
    (p) => p.package_type === 'paket' && p.status === 'arrived'
  ).length

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString)
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
    } catch {
      return 'Hari ini'
    }
  }

  const getPackageTypeDetails = (type: string) => {
    switch (type) {
      case 'gofood':
        return {
          label: 'GoFood',
          icon: <Utensils className="w-5 h-5 text-emerald-600" />,
          bgColor: 'bg-emerald-50 border-emerald-200',
          badgeColor: 'bg-emerald-100 text-emerald-800',
        }
      case 'shopeefood':
        return {
          label: 'ShopeeFood',
          icon: <Bike className="w-5 h-5 text-orange-600" />,
          bgColor: 'bg-orange-50 border-orange-200',
          badgeColor: 'bg-orange-100 text-orange-800',
        }
      case 'grabfood':
        return {
          label: 'GrabFood',
          icon: <Utensils className="w-5 h-5 text-green-600" />,
          bgColor: 'bg-green-50 border-green-200',
          badgeColor: 'bg-green-100 text-green-800',
        }
      default:
        return {
          label: 'Paket Belanja Online',
          icon: <Package className="w-5 h-5 text-blue-600" />,
          bgColor: 'bg-blue-50 border-blue-200',
          badgeColor: 'bg-blue-100 text-blue-800',
        }
    }
  }

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifikasi Paket &amp; Makanan</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Pantau kiriman barang belanjaan dan pesanan makanan yang tiba di Lobby {dummyResident.tower}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 bg-white px-3.5 py-2 rounded-xl border border-cream-300">
          <Clock className="w-4 h-4 text-[#8B6914]" />
          <span>Update Otomatis Concierge</span>
        </div>
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-3 shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Makanan Ready in Lobby */}
        <div className="glass-card p-5 border-emerald-200/60 bg-emerald-50/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">Makanan di Lobby</p>
                <p className="text-2xl font-bold text-gray-900">{activeFoodCount} Pesanan</p>
              </div>
            </div>
            {activeFoodCount > 0 && (
              <span className="animate-pulse flex h-3 w-3 rounded-full bg-emerald-500" />
            )}
          </div>
          <p className="text-[11px] text-emerald-700 mt-3 font-medium">
            {activeFoodCount > 0
              ? '🛵 Driver sudah tiba di lobby tower A. Harap segera diambil.'
              : 'Tidak ada pesanan makanan yang sedang menunggu.'}
          </p>
        </div>

        {/* Courier Packages */}
        <div className="glass-card p-5 border-blue-200/60 bg-blue-50/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">Paket Ekspedisi</p>
                <p className="text-2xl font-bold text-gray-900">{activeCourierCount} Paket</p>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-blue-700 mt-3 font-medium">
            📦 Paket tersimpan aman di meja resepsionis/concierge.
          </p>
        </div>

        {/* Location Info */}
        <div className="glass-card p-5 bg-white sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-gray-700">
            <MapPin className="w-4 h-4 text-[#8B6914]" /> Titik Pengambilan
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Meja Concierge / Resepsionis Lobby {dummyResident.tower}. Tunjukkan nomor unit{' '}
            <strong className="text-gray-900">{dummyResident.unit_number}</strong> ke petugas security.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Tabs */}
        <div className="flex gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
          {[
            { id: 'all', label: 'Semua Kiriman' },
            { id: 'food', label: `Makanan (${activeFoodCount})` },
            { id: 'courier', label: `Paket Kurir (${activeCourierCount})` },
            { id: 'picked_up', label: 'Riwayat Selesai' },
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

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari pengirim atau no. resi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 bg-white border border-cream-300 rounded-xl text-xs text-gray-800 focus:outline-none w-full sm:w-60"
          />
        </div>
      </div>

      {/* Package List Cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredPackages.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-cream-300">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium text-sm">Tidak ada kiriman yang sesuai filter</p>
            </div>
          ) : (
            filteredPackages.map((pkg) => {
              const details = getPackageTypeDetails(pkg.package_type)
              const isPickedUp = pkg.status === 'picked_up'

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={pkg.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isPickedUp
                      ? 'bg-gray-50/70 border-gray-200 opacity-60'
                      : 'bg-white border-cream-300 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-cream-100 flex items-center justify-center flex-shrink-0">
                        {details.icon}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${details.badgeColor}`}>
                            {details.label}
                          </span>
                          <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> Tiba pukul {pkg.timeLabel || formatTime(pkg.arrived_at)}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-gray-900">{pkg.sender_name}</h4>

                        {pkg.tracking_number && (
                          <p className="text-xs text-gray-500 font-mono">
                            No. Resi: <span className="font-semibold text-gray-700">{pkg.tracking_number}</span>
                          </p>
                        )}

                        {pkg.notes && (
                          <p className="text-xs text-amber-800 bg-amber-50/70 p-2 rounded-lg inline-block border border-amber-200/40">
                            📝 {pkg.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-0 border-cream-100">
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-semibold ${
                          isPickedUp
                            ? 'bg-gray-200 text-gray-600'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isPickedUp ? 'Sudah Diambil' : 'Siap Diambil di Lobby'}
                      </span>

                      {!isPickedUp && (
                        <button
                          onClick={() => handleMarkPickedUp(pkg.id)}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold rounded-xl hover:shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Konfirmasi Ambil
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>

      {/* End of Package List */}
    </div>
  )
}
