'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  Building2,
  Wrench,
  AlertTriangle,
  Calendar,
  Phone,
  ShieldCheck,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Send,
  MessageSquare,
  HelpCircle,
  ExternalLink,
  Flame,
  User,
} from 'lucide-react'
import { dummyAnnouncements, dummyResident } from '@/lib/dummy-data'
import { dummyComplaints, AdminComplaintItem } from '@/lib/dummy-admin-data'
import { formatShortDate } from '@/lib/utils'
import {
  STORAGE_KEYS,
  RESIDENT_DEMO_UNIT,
  readStorage,
  writeStorage,
  formatNowWIB,
  getInitialComplaints,
} from '@/lib/sync-storage'

const facilities = [
  {
    name: 'Kolam Renang Olympic & Jacuzzi',
    desc: 'Lantai 5 (Buka 06:00 - 21:00 WIB)',
    image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=600&q=80',
    tag: 'Fasilitas Air',
  },
  {
    name: 'Fitness & Gym Center',
    desc: 'Lantai 5 (Buka 06:00 - 22:00 WIB)',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
    tag: 'Kebugaran',
  },
  {
    name: 'Rooftop Sky Garden & Lounge',
    desc: 'Lantai 32 (Buka 07:00 - 22:00 WIB)',
    image: 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?auto=format&fit=crop&w=600&q=80',
    tag: 'Pemandangan Kota',
  },
  {
    name: 'Lobby & Concierge Resepsionis',
    desc: 'Lantai Ground (Layanan 24 Jam)',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
    tag: 'Layanan 24 Jam',
  },
]

export default function InfoApartemenPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketDescription, setTicketDescription] = useState('')
  const [ticketCategory, setTicketCategory] = useState('air')
  const [ticketSuccess, setTicketSuccess] = useState(false)
  const [myComplaints, setMyComplaints] = useState<AdminComplaintItem[]>([])
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null)
  const [announcements, setAnnouncements] = useState<any[]>(dummyAnnouncements)
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<any | null>(null)

  // Sinkronisasi otomatis daftar pengaduan unit Okta (A-12/05)
  const loadComplaints = () => {
    const all = readStorage<AdminComplaintItem[]>(STORAGE_KEYS.COMPLAINTS, getInitialComplaints())
    // Filter khusus pengaduan untuk unit A-12/05 (Okta)
    setMyComplaints(all.filter((c) => c.unit === RESIDENT_DEMO_UNIT))
  }

  // Sinkronisasi pengumuman dari Admin
  const loadAnnouncements = () => {
    const saved = localStorage.getItem('spendly_announcements')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Ambil hanya yang sudah berstatus 'terbit' (atau tanpa status jika dummy default)
        const published = parsed.filter((a: any) => a.status === 'terbit' || !a.status)
        if (published.length > 0) {
          setAnnouncements(published)
          return
        }
      } catch (e) {}
    }
    setAnnouncements(dummyAnnouncements)
  }

  useEffect(() => {
    loadComplaints()
    loadAnnouncements()
    window.addEventListener('storage', loadComplaints)
    window.addEventListener('focus', loadComplaints)
    window.addEventListener('storage', loadAnnouncements)
    window.addEventListener('focus', loadAnnouncements)
    return () => {
      window.removeEventListener('storage', loadComplaints)
      window.removeEventListener('focus', loadComplaints)
      window.removeEventListener('storage', loadAnnouncements)
      window.removeEventListener('focus', loadAnnouncements)
    }
  }, [])

  const normalizeCategory = (cat: string = '') => {
    const c = cat.toLowerCase()
    if (c.includes('maint')) return 'maintenance'
    if (c.includes('urgent') || c.includes('penting')) return 'urgent'
    if (c.includes('bayar') || c.includes('pembayaran')) return 'pembayaran'
    if (c.includes('kegiatan') || c.includes('event')) return 'event'
    return 'info'
  }

  const displayDate = (ann: any) => {
    if (ann.date) return ann.date.replace(/^Terbit\s*/i, '')
    if (ann.published_at) {
      try {
        return formatShortDate(ann.published_at)
      } catch {
        return ann.published_at
      }
    }
    return 'Hari Ini'
  }

  const filteredAnnouncements = announcements.filter((ann) => {
    if (activeCategory === 'all') return true
    return normalizeCategory(ann.category) === activeCategory
  })

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticketSubject || !ticketDescription) return

    const categoryMap: Record<string, AdminComplaintItem['category']> = {
      listrik: 'electricity',
      air: 'plumbing',
      ac: 'ac',
      lainnya: 'facility',
    }

    const currentList = readStorage<AdminComplaintItem[]>(STORAGE_KEYS.COMPLAINTS, getInitialComplaints())
    const nowText = formatNowWIB()

    const newTicket: AdminComplaintItem = {
      id: `c-${Date.now()}`,
      ticketNumber: `TKT-2026-0${82 + currentList.length}`,
      unit: RESIDENT_DEMO_UNIT,
      tower: 'Tower A',
      residentName: 'Okta',
      residentPhone: '0812-3456-7891',
      occupancyRole: 'Pemilik (Pihak 1)',
      category: categoryMap[ticketCategory] || 'facility',
      title: ticketSubject,
      description: ticketDescription,
      priority: 'tinggi',
      status: 'baru',
      createdAt: nowText,
      updatedAt: nowText,
      assignedTechnician: 'Belum Ditugaskan',
      notes: 'Laporan dikirim langsung oleh penghuni dari portal resident.',
      progressLogs: [
        {
          time: nowText,
          message: 'Tiket perbaikan dikirim oleh penghuni Unit A-12/05 dan menunggu penugasan teknisi.',
          actor: 'Penghuni',
          status: 'baru',
        },
      ],
    }

    const updated = [newTicket, ...currentList]
    localStorage.setItem(STORAGE_KEYS.COMPLAINT_COUNT, String(updated.filter((c) => c.status === 'baru').length))
    writeStorage(STORAGE_KEYS.COMPLAINTS, updated)

    setMyComplaints(updated.filter((c) => c.unit === RESIDENT_DEMO_UNIT))
    setTicketSuccess(true)
    setTimeout(() => {
      setTicketSubject('')
      setTicketDescription('')
      setTicketSuccess(false)
    }, 3500)
  }

  const handleConfirmRepair = (id: string) => {
    const nowText = formatNowWIB()
    const currentList = readStorage<AdminComplaintItem[]>(STORAGE_KEYS.COMPLAINTS, getInitialComplaints())
    const updated = currentList.map((c) => {
      if (c.id !== id) return c
      return {
        ...c,
        residentConfirmed: true,
        updatedAt: nowText,
        progressLogs: [
          ...(c.progressLogs || []),
          {
            time: nowText,
            message: 'Penghuni mengonfirmasi hasil perbaikan sudah berfungsi dengan baik.',
            actor: 'Penghuni' as const,
            status: 'selesai' as const,
          },
        ],
      }
    })
    writeStorage(STORAGE_KEYS.COMPLAINTS, updated)
    setMyComplaints(updated.filter((c) => c.unit === RESIDENT_DEMO_UNIT))
  }

  const getCategoryBadge = (cat: string) => {
    const c = normalizeCategory(cat)
    switch (c) {
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
            <Wrench className="w-3 h-3" /> Maintenance
          </span>
        )
      case 'urgent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <AlertTriangle className="w-3 h-3" /> Penting / Urgent
          </span>
        )
      case 'event':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
            <Sparkles className="w-3 h-3" /> Kegiatan
          </span>
        )
      case 'pembayaran':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Calendar className="w-3 h-3" /> Pembayaran
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <Calendar className="w-3 h-3" /> Info Umum
          </span>
        )
    }
  }

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header with Visual Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg border border-cream-300 min-h-[180px] flex items-end p-6 md:p-8 bg-[#1A130B]">
        <Image
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1400&q=80"
          alt="Veloura Residence Exterior"
          fill
          className="object-cover opacity-45"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A130B] via-[#1A130B]/60 to-transparent" />

        <div className="relative z-10 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4A265]/30 backdrop-blur-md text-[#F5EDDB] text-xs font-semibold mb-2 border border-[#C4A265]/40">
            <Building2 className="w-3.5 h-3.5" /> Kawasan Residensial Terpadu
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Veloura Residence Jakarta</h1>
          <p className="text-stone-300 text-xs md:text-sm mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C4A265]" /> Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan, Pengelola: {dummyResident.management_company}
          </p>
        </div>
      </div>

      {/* Building Stats & Emergency Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="font-bold text-gray-900 text-base mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#8B6914]" /> Sekilas Properti &amp; Operasional
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
            <div className="bg-cream-100/70 p-3 rounded-xl border border-cream-200">
              <span className="text-gray-400 block mb-0.5">Pengelola Gedung</span>
              <span className="font-semibold text-gray-800">{dummyResident.management_company}</span>
            </div>
            <div className="bg-cream-100/70 p-3 rounded-xl border border-cream-200">
              <span className="text-gray-400 block mb-0.5">Total Tower</span>
              <span className="font-semibold text-gray-800">3 Tower (A, B, C)</span>
            </div>
            <div className="bg-cream-100/70 p-3 rounded-xl border border-cream-200">
              <span className="text-gray-400 block mb-0.5">Kantor Pengelola</span>
              <span className="font-semibold text-gray-800">Lantai Mezanin Tower A</span>
            </div>
            <div className="bg-cream-100/70 p-3 rounded-xl border border-cream-200">
              <span className="text-gray-400 block mb-0.5">Security / Helpdesk</span>
              <span className="font-semibold text-emerald-700">24 Jam Standby</span>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="glass-card p-6 bg-gradient-to-br from-cream-100/80 to-white">
          <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#8B6914]" /> Kontak Cepat &amp; Helpdesk
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-sm">
              <span className="text-gray-600 font-medium">Lobby &amp; Security</span>
              <a href="tel:0215551234" className="font-mono font-bold text-primary-600 hover:underline">
                (021) 555-1234
              </a>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-sm">
              <span className="text-gray-600 font-medium">Teknisi / Engineering</span>
              <a href="tel:0215551235" className="font-mono font-bold text-primary-600 hover:underline">
                (021) 555-1235
              </a>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-sm">
              <span className="text-gray-600 font-medium">Customer Service</span>
              <a href="tel:081299998888" className="font-mono font-bold text-emerald-600 hover:underline">
                0812-9999-8888
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* VISUAL GALLERY FASILITAS PENGHUNI */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#8B6914]" /> Fasilitas Eksklusif Penghuni
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Daftar fasilitas yang dapat dinikmati oleh seluruh penghuni Veloura Residence
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {facilities.map((fac, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl overflow-hidden border border-cream-300 shadow-sm group transition-all"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <Image
                  src={fac.image}
                  alt={fac.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold">
                  {fac.tag}
                </span>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{fac.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{fac.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Announcements & Maintenance Schedules */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#8B6914]" /> Jadwal Pemeliharaan &amp; Pengumuman
            </h3>
            <p className="text-xs text-gray-500">Info operasional terkini dari tim pengelola</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'maintenance', label: 'Maintenance' },
              { id: 'urgent', label: 'Penting' },
              { id: 'pembayaran', label: 'Pembayaran' },
              { id: 'info', label: 'Info' },
              { id: 'event', label: 'Kegiatan' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeCategory === tab.id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Announcement Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredAnnouncements.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-12 text-center bg-cream-50 rounded-2xl border border-dashed border-cream-300 text-gray-500 text-xs"
              >
                Belum ada pengumuman untuk kategori ini.
              </motion.div>
            ) : (
              filteredAnnouncements.map((ann) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={ann.id}
                  onClick={() => setSelectedAnnouncement(ann)}
                  className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md hover:border-[#C4A265]/50 transition-all flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      {getCategoryBadge(ann.category)}
                      <span className="text-xs text-gray-400 font-medium">
                        {displayDate(ann)}
                      </span>
                    </div>
                    <h4 className="font-bold text-base text-gray-900 group-hover:text-[#8B6914] transition-colors mb-1">
                      {ann.title}
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                      {ann.content || ann.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-cream-100 flex items-center justify-between text-[11px] text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Diterbitkan oleh Building Management
                    </span>
                    <span className="text-primary-600 font-medium group-hover:underline">
                      Detail →
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal Detail Pengumuman */}
      <AnimatePresence>
        {selectedAnnouncement && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white max-w-lg w-full rounded-3xl p-6 shadow-2xl border border-cream-300 space-y-4"
            >
              <div className="flex items-center justify-between">
                {getCategoryBadge(selectedAnnouncement.category)}
                <span className="text-xs text-gray-400 font-medium">
                  {displayDate(selectedAnnouncement)}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {selectedAnnouncement.title}
                </h3>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#8B6914]" />
                  Diterbitkan oleh Manajemen Veloura Residence
                </div>
              </div>

              <div className="bg-cream-50 p-4 rounded-2xl border border-cream-200">
                <p className="text-xs md:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {selectedAnnouncement.content || selectedAnnouncement.description}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAnnouncement(null)}
                  className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Status Pengaduan & Progres Perbaikan Unit Saya (A-12/05) */}
      <div id="perbaikan" className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8B6914]" /> Progres Perbaikan &amp; Pengaduan Unit {dummyResident.unit_number}
            </h3>
            <p className="text-xs text-gray-500">
              Pantau progres penanganan kerusakan, teknisi bertugas, dan estimasi selesai secara real-time.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cream-100 text-[#8B6914] border border-cream-300">
            {myComplaints.length} Laporan
          </span>
        </div>

        {myComplaints.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">Belum ada tiket pengaduan aktif.</p>
        ) : (
          <div className="space-y-4">
            {myComplaints.map((item) => {
              const stepIndex = item.status === 'baru' ? 1 : item.status === 'proses' ? 2 : 3
              const isExpanded = expandedComplaintId === item.id
              const logs = item.progressLogs || []

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white border border-cream-300 shadow-sm space-y-3.5 transition-all"
                >
                  {/* Header Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-gray-400">{item.ticketNumber}</span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          item.status === 'baru'
                            ? 'bg-red-100 text-red-700'
                            : item.status === 'proses'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {item.status === 'baru'
                          ? 'Menunggu Penugasan'
                          : item.status === 'proses'
                          ? 'Sedang Ditangani Teknisi'
                          : 'Perbaikan Selesai'}
                      </span>
                      {item.estimatedCompletion && item.status !== 'selesai' && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Estimasi: {item.estimatedCompletion}
                        </span>
                      )}
                      {item.residentConfirmed && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          ✓ Sudah Dikonfirmasi Beres
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-400">{item.updatedAt || item.createdAt}</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{item.title}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed mt-1">{item.description}</p>
                  </div>

                  {/* Visual Progress Stepper */}
                  <div className="bg-cream-50/70 p-3.5 rounded-xl border border-cream-200">
                    <div className="grid grid-cols-3 gap-2 items-center relative">
                      {[
                        { step: 1, label: 'Laporan Diterima', sub: item.createdAt },
                        {
                          step: 2,
                          label: 'Teknisi Ditangani',
                          sub:
                            item.assignedTechnician && item.assignedTechnician !== 'Belum Ditugaskan'
                              ? item.assignedTechnician.split(' (')[0]
                              : 'Menunggu penugasan',
                        },
                        {
                          step: 3,
                          label: 'Perbaikan Selesai',
                          sub: item.status === 'selesai' ? 'Unit kembali normal' : 'Dalam antrean',
                        },
                      ].map((st) => {
                        const isDone = stepIndex >= st.step
                        const isActive = stepIndex === st.step && item.status !== 'selesai'
                        return (
                          <div key={st.step} className="flex flex-col items-center text-center relative z-10">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                                isDone
                                  ? st.step === 3
                                    ? 'bg-emerald-600 text-white'
                                    : isActive
                                    ? 'bg-amber-500 text-white ring-4 ring-amber-200'
                                    : 'bg-[#8B6914] text-white'
                                  : 'bg-gray-200 text-gray-500'
                              }`}
                            >
                              {isDone && !isActive ? '✓' : st.step}
                            </div>
                            <span
                              className={`text-[11px] font-bold mt-1.5 ${
                                isDone ? 'text-gray-900' : 'text-gray-400'
                              }`}
                            >
                              {st.label}
                            </span>
                            <span className="text-[10px] text-gray-500 line-clamp-1">{st.sub}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Latest Note + Technician + Timeline Toggle */}
                  <div className="pt-2 border-t border-cream-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-gray-600 font-semibold flex items-center gap-1">
                        <Wrench className="w-3.5 h-3.5 text-[#8B6914]" />
                        {item.assignedTechnician || 'Belum Ditugaskan'}
                      </span>
                      {item.notes && (
                        <span className="text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/70">
                          Progres: {item.notes}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {item.status === 'selesai' && !item.residentConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleConfirmRepair(item.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition-all shadow-xs active:scale-95"
                        >
                          Konfirmasi Perbaikan Beres
                        </button>
                      )}
                      {logs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedComplaintId(isExpanded ? null : item.id)}
                          className="px-3 py-1.5 bg-cream-100 hover:bg-cream-200 text-gray-700 rounded-lg text-[11px] font-semibold border border-cream-300 transition-colors"
                        >
                          {isExpanded ? 'Tutup Riwayat' : `Lihat Riwayat (${logs.length})`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable Timeline Logs */}
                  {isExpanded && logs.length > 0 && (
                    <div className="bg-cream-50/60 p-3.5 rounded-xl border border-cream-200 space-y-2">
                      <p className="text-[11px] font-bold text-gray-700">Log Aktivitas Perbaikan</p>
                      <div className="space-y-2">
                        {logs.map((log, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-[11px]">
                            <span
                              className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
                                log.status === 'selesai'
                                  ? 'bg-emerald-500'
                                  : log.status === 'proses'
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                              }`}
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-gray-800">{log.actor}</span>
                                <span className="text-[10px] text-gray-400">{log.time}</span>
                              </div>
                              <p className="text-gray-600">{log.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Lapor Kendala / Request Maintenance */}
      <div className="glass-card p-6">
        <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-[#8B6914]" /> Lapor Kendala / Request Teknisi
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Laporkan kendala fasilitas unit (pipa bocor, AC, kelistrikan) langsung ke tim engineering.
        </p>

        {ticketSuccess ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>
              Laporan berhasil dikirim! Petugas maintenance akan menghubungi Anda ke unit {dummyResident.unit_number}.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSendTicket} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                  Kategori Kendala
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-white focus:outline-none"
                >
                  <option value="listrik">Kelistrikan / Lampu</option>
                  <option value="air">Pipa / Aliran Air</option>
                  <option value="ac">AC / Ventilasi</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                  Judul Singkat
                </label>
                <input
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Contoh: Wastafel bocor"
                  required
                  className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                Deskripsi Masalah
              </label>
              <textarea
                rows={2}
                value={ticketDescription}
                onChange={(e) => setTicketDescription(e.target.value)}
                placeholder="Jelaskan detail kendala yang dialami..."
                required
                className="w-full text-xs p-2.5 rounded-xl border border-cream-300 bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white text-xs font-semibold rounded-xl hover:shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" /> Kirim Laporan ke Teknisi
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
