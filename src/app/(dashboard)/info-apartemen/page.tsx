'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
} from 'lucide-react'
import { dummyAnnouncements, dummyResident } from '@/lib/dummy-data'
import { formatShortDate } from '@/lib/utils'

export default function InfoApartemenPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketDescription, setTicketDescription] = useState('')
  const [ticketCategory, setTicketCategory] = useState('listrik')
  const [ticketSuccess, setTicketSuccess] = useState(false)

  const filteredAnnouncements = dummyAnnouncements.filter((ann) => {
    if (activeCategory === 'all') return true
    return ann.category === activeCategory
  })

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticketSubject || !ticketDescription) return
    setTicketSuccess(true)
    setTimeout(() => {
      setTicketSubject('')
      setTicketDescription('')
      setTicketSuccess(false)
    }, 3000)
  }

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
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
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Informasi &amp; Pengumuman Apartemen</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Pusat informasi pemeliharaan gedung, operasional, dan layanan penghuni Veloura Residence
        </p>
      </div>

      {/* Building Profile & Emergency Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 glass-card p-6 relative overflow-hidden">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8B6914] to-[#C4A265] text-white flex items-center justify-center font-bold shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Veloura Residence Jakarta</h3>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#8B6914]" /> Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-cream-200">
            <div className="bg-cream-100/60 p-3 rounded-xl">
              <span className="text-gray-400 block mb-0.5">Pengelola</span>
              <span className="font-semibold text-gray-800">{dummyResident.management_company}</span>
            </div>
            <div className="bg-cream-100/60 p-3 rounded-xl">
              <span className="text-gray-400 block mb-0.5">Total Tower</span>
              <span className="font-semibold text-gray-800">3 Tower (A, B, C)</span>
            </div>
            <div className="bg-cream-100/60 p-3 rounded-xl">
              <span className="text-gray-400 block mb-0.5">Jam Operasional Kantor</span>
              <span className="font-semibold text-gray-800">08:00 - 17:00 WIB</span>
            </div>
            <div className="bg-cream-100/60 p-3 rounded-xl">
              <span className="text-gray-400 block mb-0.5">Security / Helpdesk</span>
              <span className="font-semibold text-emerald-700">24 Jam Standby</span>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="glass-card p-6 bg-gradient-to-br from-cream-100/80 to-white">
          <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#8B6914]" /> Kontak Darurat &amp; Helpdesk
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-2xl shadow-cream-100">
              <span className="text-gray-600 font-medium">Lobby &amp; Security 24 Jam</span>
              <a href="tel:0215551234" className="font-mono font-bold text-primary-600 hover:underline">
                (021) 555-1234
              </a>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-2xl shadow-cream-100">
              <span className="text-gray-600 font-medium">Engineering / Teknisi</span>
              <a href="tel:0215551235" className="font-mono font-bold text-primary-600 hover:underline">
                (021) 555-1235
              </a>
            </div>
            <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-cream-200 shadow-2xl shadow-cream-100">
              <span className="text-gray-600 font-medium">Customer Service</span>
              <a href="tel:081299998888" className="font-mono font-bold text-emerald-600 hover:underline">
                0812-9999-8888
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements & Maintenance Schedules */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#8B6914]" /> Jadwal Pemeliharaan &amp; Berita Apartemen
          </h3>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-cream-100 p-1 rounded-2xl border border-cream-300">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'maintenance', label: 'Maintenance' },
              { id: 'urgent', label: 'Penting' },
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
            {filteredAnnouncements.map((ann) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={ann.id}
                className="bg-white p-5 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    {getCategoryBadge(ann.category)}
                    <span className="text-xs text-gray-400 font-medium">
                      {formatShortDate(ann.published_at)}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-gray-900 mb-1">{ann.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{ann.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-cream-100 flex items-center justify-between text-[11px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Diterbitkan oleh Building Management
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Facilities & Resident Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        {/* Facilities */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8B6914]" /> Fasilitas Penghuni
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-cream-200">
              <p className="font-bold text-gray-800">🏊 Kolam Renang Olympic</p>
              <p className="text-gray-500 mt-1">Lantai 5 · 06:00 - 21:00 WIB</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-cream-200">
              <p className="font-bold text-gray-800">🏋️ Fitness &amp; Gym Center</p>
              <p className="text-gray-500 mt-1">Lantai 5 · 06:00 - 22:00 WIB</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-cream-200">
              <p className="font-bold text-gray-800">🌳 Rooftop Sky Garden</p>
              <p className="text-gray-500 mt-1">Lantai 32 · 07:00 - 22:00 WIB</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-cream-200">
              <p className="font-bold text-gray-800">🎾 Lapangan Tenis</p>
              <p className="text-gray-500 mt-1">Lantai 6 · Reservasi via CS</p>
            </div>
          </div>
        </div>

        {/* Lapor Gangguan / Request Maintenance */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#8B6914]" /> Lapor Kendala / Request Teknisi
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Laporkan masalah fasilitas unit (pipa bocor, AC, listrik) langsung ke tim engineering.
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
              <div className="grid grid-cols-2 gap-2">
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
    </div>
  )
}
