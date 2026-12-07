'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Search,
  Filter,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronDown,
  X,
  Phone,
  MapPin,
  User,
  Wrench,
  MessageSquare,
  ArrowUpRight,
  Flame,
  Zap,
  Droplets,
  ShieldAlert,
  Sparkles,
  Wind,
  Camera,
  Plus,
} from 'lucide-react'
import { dummyComplaints, AdminComplaintItem, ComplaintProgressLog } from '@/lib/dummy-admin-data'
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  formatNowWIB,
  getInitialComplaints,
} from '@/lib/sync-storage'

const categoryConfig: Record<string, { label: string; icon: any; color: string }> = {
  plumbing: { label: 'Pipa / Air', icon: Droplets, color: 'text-blue-600 bg-blue-100' },
  electricity: { label: 'Listrik', icon: Zap, color: 'text-yellow-700 bg-yellow-100' },
  ac: { label: 'AC / Pendingin', icon: Wind, color: 'text-cyan-600 bg-cyan-100' },
  facility: { label: 'Fasilitas', icon: Wrench, color: 'text-purple-600 bg-purple-100' },
  cleanliness: { label: 'Kebersihan', icon: Sparkles, color: 'text-emerald-600 bg-emerald-100' },
  security: { label: 'Keamanan', icon: ShieldAlert, color: 'text-red-600 bg-red-100' },
}

const priorityConfig: Record<string, { label: string; color: string; dotColor: string }> = {
  darurat: { label: 'Darurat', color: 'bg-red-100 text-red-800 border-red-200', dotColor: 'bg-red-500' },
  tinggi: { label: 'Tinggi', color: 'bg-orange-100 text-orange-800 border-orange-200', dotColor: 'bg-orange-500' },
  normal: { label: 'Normal', color: 'bg-gray-100 text-gray-700 border-gray-200', dotColor: 'bg-gray-400' },
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  baru: { label: 'Baru', color: 'bg-red-100 text-red-700', icon: Flame },
  proses: { label: 'Sedang Ditangani', color: 'bg-amber-100 text-amber-700', icon: Clock },
  selesai: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
}

const technicianOptions = [
  'Belum Ditugaskan',
  'Pak Budi (Teknisi Lift & IT)',
  'Pak Yanto (Teknisi Listrik)',
  'Pak Rudi (Teknisi Pipa)',
  'Pak Agung (Teknisi AC)',
  'Tim Kebersihan Lantai',
  'Security Team',
]

export default function PengaduanPage() {
  const [complaints, setComplaints] = useState<AdminComplaintItem[]>(dummyComplaints)
  const [filterStatus, setFilterStatus] = useState<string>('semua')
  const [filterPriority, setFilterPriority] = useState<string>('semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState<AdminComplaintItem | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // State Form Pengaduan Baru oleh Admin
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [newUnit, setNewUnit] = useState('A-12/05')
  const [newResidentName, setNewResidentName] = useState('Okta')
  const [newResidentPhone, setNewResidentPhone] = useState('0812-3456-7891')
  const [newCategory, setNewCategory] = useState<AdminComplaintItem['category']>('plumbing')
  const [newPriority, setNewPriority] = useState<AdminComplaintItem['priority']>('tinggi')
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newTechnician, setNewTechnician] = useState('Belum Ditugaskan')
  const [newNotes, setNewNotes] = useState('')

  const persistComplaints = (updated: AdminComplaintItem[]) => {
    setComplaints(updated)
    const remainingNew = updated.filter((c) => c.status === 'baru').length
    localStorage.setItem(STORAGE_KEYS.COMPLAINT_COUNT, String(remainingNew))
    writeStorage(STORAGE_KEYS.COMPLAINTS, updated)
  }

  const handleCreateComplaint = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newDescription) return

    const nowText = formatNowWIB()
    const initialStatus: AdminComplaintItem['status'] =
      newTechnician !== 'Belum Ditugaskan' ? 'proses' : 'baru'

    const logs: ComplaintProgressLog[] = [
      {
        time: nowText,
        message:
          newTechnician !== 'Belum Ditugaskan'
            ? `Tiket dibuat pengelola dan langsung menugaskan ${newTechnician}.`
            : 'Tiket pengaduan dicatat pengelola dan menunggu penugasan teknisi.',
        actor: 'Admin',
        status: initialStatus,
      },
    ]

    const newTicket: AdminComplaintItem = {
      id: `c-${Date.now()}`,
      ticketNumber: `TKT-2026-0${85 + complaints.length}`,
      unit: newUnit,
      tower: newUnit.startsWith('A') ? 'Tower A' : newUnit.startsWith('B') ? 'Tower B' : 'Tower C',
      residentName: newResidentName,
      residentPhone: newResidentPhone,
      occupancyRole: 'Pemilik (Pihak 1)',
      category: newCategory,
      title: newTitle,
      description: newDescription,
      priority: newPriority,
      status: initialStatus,
      createdAt: nowText,
      updatedAt: nowText,
      assignedTechnician: newTechnician,
      notes: newNotes,
      progressLogs: logs,
    }

    const updated = [newTicket, ...complaints]
    persistComplaints(updated)

    setIsNewModalOpen(false)
    setNewTitle('')
    setNewDescription('')
    setNewNotes('')
    showToast(`Pengaduan untuk Unit ${newUnit} (${newResidentName}) berhasil dicatat & masuk ke portal penghuni!`)
  }

  const loadComplaints = () => {
    const loaded = readStorage<AdminComplaintItem[]>(STORAGE_KEYS.COMPLAINTS, getInitialComplaints())
    setComplaints(loaded)
    setSelectedComplaint((prev) => (prev ? loaded.find((c) => c.id === prev.id) || prev : null))
  }

  useEffect(() => {
    loadComplaints()
    window.addEventListener('storage', loadComplaints)
    window.addEventListener('focus', loadComplaints)
    return () => {
      window.removeEventListener('storage', loadComplaints)
      window.removeEventListener('focus', loadComplaints)
    }
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // Filter logic
  const filtered = complaints.filter((c) => {
    const matchStatus = filterStatus === 'semua' || c.status === filterStatus
    const matchPriority = filterPriority === 'semua' || c.priority === filterPriority
    const q = searchQuery.toLowerCase()
    const matchSearch =
      !q ||
      c.unit.toLowerCase().includes(q) ||
      c.residentName.toLowerCase().includes(q) ||
      c.ticketNumber.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q)
    return matchStatus && matchPriority && matchSearch
  })

  const countByStatus = (s: string) => complaints.filter(c => c.status === s).length

  const handleStatusChange = (id: string, newStatus: 'baru' | 'proses' | 'selesai') => {
    const nowText = formatNowWIB()
    const statusLabel = statusConfig[newStatus].label
    const statusMessageMap: Record<string, string> = {
      baru: 'Status tiket dikembalikan ke antrean Baru.',
      proses: 'Teknisi mulai menangani dan melakukan perbaikan di lokasi.',
      selesai: 'Perbaikan telah diselesaikan oleh tim teknisi dan pengelola.',
    }

    const updated = complaints.map((c) => {
      if (c.id !== id) return c
      const nextLog: ComplaintProgressLog = {
        time: nowText,
        message: statusMessageMap[newStatus],
        actor: 'Admin',
        status: newStatus,
      }
      return {
        ...c,
        status: newStatus,
        updatedAt: nowText,
        progressLogs: [...(c.progressLogs || []), nextLog],
      }
    })

    persistComplaints(updated)
    if (selectedComplaint?.id === id) {
      setSelectedComplaint(updated.find((c) => c.id === id) || null)
    }
    showToast(`Status tiket berhasil diperbarui menjadi "${statusLabel}" & otomatis tampil di portal penghuni`)
  }

  const handleTechnicianChange = (id: string, tech: string) => {
    const nowText = formatNowWIB()
    const updated = complaints.map((c) => {
      if (c.id !== id) return c
      const nextStatus: AdminComplaintItem['status'] =
        c.status === 'baru' && tech !== 'Belum Ditugaskan' ? 'proses' : c.status
      const nextLog: ComplaintProgressLog = {
        time: nowText,
        message:
          tech === 'Belum Ditugaskan'
            ? 'Penugasan teknisi dilepas oleh admin.'
            : `Teknisi ${tech} ditugaskan untuk melakukan pengecekan & perbaikan.`,
        actor: 'Admin',
        status: nextStatus,
      }
      return {
        ...c,
        assignedTechnician: tech,
        status: nextStatus,
        updatedAt: nowText,
        progressLogs: [...(c.progressLogs || []), nextLog],
      }
    })

    persistComplaints(updated)
    if (selectedComplaint?.id === id) {
      setSelectedComplaint(updated.find((c) => c.id === id) || null)
    }
    showToast(`Teknisi "${tech}" berhasil ditugaskan & progres perbaikan diperbarui ke penghuni`)
  }

  const handleUpdateProgress = (id: string, message: string, eta?: string) => {
    if (!message.trim() && !eta?.trim()) return
    const nowText = formatNowWIB()
    const updated = complaints.map((c) => {
      if (c.id !== id) return c
      const nextStatus: AdminComplaintItem['status'] = c.status === 'baru' ? 'proses' : c.status
      const nextLogs = message.trim()
        ? [
            ...(c.progressLogs || []),
            {
              time: nowText,
              message: message.trim(),
              actor: 'Teknisi' as const,
              status: nextStatus,
            },
          ]
        : c.progressLogs || []
      return {
        ...c,
        status: nextStatus,
        notes: message.trim() || c.notes,
        estimatedCompletion: eta?.trim() || c.estimatedCompletion,
        updatedAt: nowText,
        progressLogs: nextLogs,
      }
    })

    persistComplaints(updated)
    if (selectedComplaint?.id === id) {
      setSelectedComplaint(updated.find((c) => c.id === id) || null)
    }
    showToast('Catatan progres perbaikan berhasil dikirim dan tampil langsung di portal penghuni!')
  }

  const statusTabs = [
    { key: 'semua', label: 'Semua', count: complaints.length },
    { key: 'baru', label: 'Baru', count: countByStatus('baru') },
    { key: 'proses', label: 'Sedang Ditangani', count: countByStatus('proses') },
    { key: 'selesai', label: 'Selesai', count: countByStatus('selesai') },
  ]

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pengaduan Penghuni</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola dan tanggapi laporan masalah, kerusakan, dan keluhan dari penghuni Veloura Residence
          </p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          Input Pengaduan Baru
        </button>
      </div>

      {/* Toast */}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-red-200/60 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2.5 w-2.5">
              {countByStatus('baru') > 0 && (
                <span className="beacon-red absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${countByStatus('baru') > 0 ? 'bg-red-500' : 'bg-gray-300'}`}></span>
            </span>
            <span className="text-xs font-semibold text-red-800">Pengaduan baru</span>
          </div>
          <p className="text-xl font-bold text-red-700">{countByStatus('baru')} tiket</p>
          <p className="text-xs text-red-600/70 mt-1">Belum ada teknisi ditugaskan</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200/60 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2.5 w-2.5">
              {countByStatus('proses') > 0 && (
                <span className="beacon-amber absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${countByStatus('proses') > 0 ? 'bg-amber-500' : 'bg-gray-300'}`}></span>
            </span>
            <span className="text-xs font-semibold text-amber-800">Sedang ditangani</span>
          </div>
          <p className="text-xl font-bold text-amber-700">{countByStatus('proses')} tiket</p>
          <p className="text-xs text-amber-600/70 mt-1">Teknisi sedang proses perbaikan</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200/60 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span className="text-xs font-semibold text-emerald-800">Selesai bulan ini</span>
          </div>
          <p className="text-xl font-bold text-emerald-700">{countByStatus('selesai')} tiket</p>
          <p className="text-xs text-emerald-600/70 mt-1">Sudah ditangani dan dikonfirmasi</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-cream-300 shadow-sm space-y-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterStatus === tab.key
                  ? 'bg-[#8B6914] text-white shadow-sm'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              {tab.label}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                filterStatus === tab.key ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Priority filter */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari unit, nama penghuni, atau nomor tiket..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-cream-50 border border-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C4A265]/40 focus:border-[#C4A265]"
            />
          </div>
          <div className="relative">
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2.5 text-xs bg-cream-50 border border-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C4A265]/40 focus:border-[#C4A265] font-semibold text-gray-700 cursor-pointer"
            >
              <option value="semua">Semua Prioritas</option>
              <option value="darurat">Darurat</option>
              <option value="tinggi">Tinggi</option>
              <option value="normal">Normal</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Complaint Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-cream-300 text-center">
            <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500">Tidak ada pengaduan ditemukan</p>
            <p className="text-xs text-gray-400 mt-1">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        ) : (
          filtered.map((complaint) => {
            const cat = categoryConfig[complaint.category]
            const pri = priorityConfig[complaint.priority]
            const stat = statusConfig[complaint.status]
            const StatIcon = stat.icon
            const CatIcon = cat.icon

            return (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-cream-300 shadow-sm hover:shadow-md hover:scale-[1.005] transition-all duration-200 cursor-pointer overflow-hidden"
                onClick={() => setSelectedComplaint(complaint)}
              >
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    {/* Left side info */}
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Category Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cat.color}`}>
                        <CatIcon className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-bold text-gray-400">{complaint.ticketNumber}</span>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pri.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${pri.dotColor}`}></span>
                            {pri.label}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${stat.color}`}>
                            <StatIcon className="w-3 h-3" />
                            {stat.label}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-gray-900 truncate">{complaint.title}</h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {complaint.unit} - {complaint.tower}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {complaint.residentName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {complaint.createdAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right side — Technician & Action */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {complaint.assignedTechnician && complaint.assignedTechnician !== 'Belum Ditugaskan' && (
                        <span className="text-[10px] font-semibold text-gray-500 bg-cream-100 px-2 py-1 rounded-lg flex items-center gap-1">
                          <Wrench className="w-3 h-3" />
                          {complaint.assignedTechnician.split(' (')[0]}
                        </span>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedComplaint(complaint) }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-cream-100 text-gray-700 hover:bg-cream-200 transition-all border border-cream-300"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>

                {/* Priority bar indicator */}
                {complaint.priority === 'darurat' && (
                  <div className="h-1 bg-gradient-to-r from-red-500 via-red-400 to-transparent"></div>
                )}
                {complaint.priority === 'tinggi' && (
                  <div className="h-0.5 bg-gradient-to-r from-orange-400 via-orange-300 to-transparent"></div>
                )}
              </motion.div>
            )
          })
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedComplaint(null)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-4 sm:inset-auto sm:top-[5%] sm:left-1/2 sm:-translate-x-1/2 z-50 bg-white rounded-3xl shadow-2xl border border-cream-300 w-auto sm:w-[560px] max-h-[90vh] overflow-y-auto"
            >
              <DetailModal
                complaint={selectedComplaint}
                onClose={() => setSelectedComplaint(null)}
                onStatusChange={handleStatusChange}
                onTechnicianChange={handleTechnicianChange}
                onUpdateProgress={handleUpdateProgress}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Modal Input Pengaduan Baru oleh Admin */}
      <AnimatePresence>
        {isNewModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewModalOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-4 sm:inset-auto sm:top-[5%] sm:left-1/2 sm:-translate-x-1/2 z-50 bg-white rounded-3xl shadow-2xl border border-cream-300 w-auto sm:w-[560px] max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                  <div>
                    <h3 className="font-bold text-base text-gray-900">Input Pengaduan Baru</h3>
                    <p className="text-xs text-gray-500">Catat keluhan kerusakan langsung ke unit penghuni</p>
                  </div>
                  <button onClick={() => setIsNewModalOpen(false)} className="p-2 hover:bg-cream-100 rounded-xl text-gray-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateComplaint} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-gray-700 block mb-1">Unit Hunian</label>
                      <select
                        value={newUnit}
                        onChange={(e) => {
                          const u = e.target.value
                          setNewUnit(u)
                          if (u === 'A-12/05') {
                            setNewResidentName('Okta')
                            setNewResidentPhone('0812-3456-7891')
                          } else if (u === 'B-03/11') {
                            setNewResidentName('Dr. Budi Santoso')
                            setNewResidentPhone('0811-9876-5432')
                          } else if (u === 'C-08/02') {
                            setNewResidentName('Dimas Pratama')
                            setNewResidentPhone('0878-4455-6021')
                          } else {
                            setNewResidentName('Penghuni')
                            setNewResidentPhone('0812-0000-0000')
                          }
                        }}
                        className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-bold"
                      >
                        <option value="A-12/05">A-12/05 (Okta - Demo Utama)</option>
                        <option value="B-03/11">B-03/11 (Dr. Budi Santoso)</option>
                        <option value="C-08/02">C-08/02 (Dimas Pratama)</option>
                        <option value="D-02/06">D-02/06 (Sarah Anindya)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-gray-700 block mb-1">Nama Pelapor</label>
                      <input
                        type="text"
                        value={newResidentName}
                        onChange={(e) => setNewResidentName(e.target.value)}
                        required
                        className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-gray-700 block mb-1">Kategori Masalah</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as any)}
                        className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-semibold"
                      >
                        <option value="plumbing">Pipa / Aliran Air</option>
                        <option value="electricity">Kelistrikan</option>
                        <option value="ac">AC / Pendingin</option>
                        <option value="facility">Fasilitas Unit</option>
                        <option value="cleanliness">Kebersihan</option>
                        <option value="security">Keamanan</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-gray-700 block mb-1">Tingkat Prioritas</label>
                      <select
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value as any)}
                        className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-semibold text-red-700"
                      >
                        <option value="darurat">Darurat (Segera)</option>
                        <option value="tinggi">Tinggi (Hari ini)</option>
                        <option value="normal">Normal (Antrean)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-gray-700 block mb-1">Judul Pengaduan</label>
                    <input
                      type="text"
                      placeholder="Contoh: Saluran pembuangan air tersumbat"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                      className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-medium"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-gray-700 block mb-1">Deskripsi Lengkap Kendala</label>
                    <textarea
                      rows={3}
                      placeholder="Jelaskan detail masalah atau permintaan teknisi..."
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      required
                      className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-medium"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-gray-700 block mb-1">Tugaskan Teknisi (Opsional)</label>
                    <select
                      value={newTechnician}
                      onChange={(e) => setNewTechnician(e.target.value)}
                      className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-medium"
                    >
                      {technicianOptions.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-gray-700 block mb-1">Catatan Khusus untuk Teknisi / Penghuni</label>
                    <input
                      type="text"
                      placeholder="Contoh: Kunjungan di atas pukul 14:00 WIB"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      className="w-full p-2.5 bg-cream-50 border border-cream-300 rounded-xl font-medium"
                    />
                  </div>

                  <div className="pt-3 border-t border-cream-200 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsNewModalOpen(false)}
                      className="px-4 py-2 bg-cream-100 hover:bg-cream-200 text-gray-700 rounded-xl font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl font-semibold shadow-sm active:scale-95 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Simpan &amp; Terbitkan ke Penghuni
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function DetailModal({
  complaint,
  onClose,
  onStatusChange,
  onTechnicianChange,
  onUpdateProgress,
}: {
  complaint: AdminComplaintItem
  onClose: () => void
  onStatusChange: (id: string, status: 'baru' | 'proses' | 'selesai') => void
  onTechnicianChange: (id: string, tech: string) => void
  onUpdateProgress: (id: string, message: string, eta?: string) => void
}) {
  const [progressNote, setProgressNote] = useState('')
  const [progressEta, setProgressEta] = useState(complaint.estimatedCompletion || '')
  const cat = categoryConfig[complaint.category]
  const pri = priorityConfig[complaint.priority]
  const stat = statusConfig[complaint.status]
  const StatIcon = stat.icon
  const CatIcon = cat.icon

  const submitProgress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!progressNote.trim() && !progressEta.trim()) return
    onUpdateProgress(complaint.id, progressNote, progressEta)
    setProgressNote('')
  }

  return (
    <div className="p-6 space-y-5">
      {/* Modal Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold text-gray-400">{complaint.ticketNumber}</span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pri.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${pri.dotColor}`}></span>
              {pri.label}
            </span>
            {complaint.residentConfirmed && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3" /> Dikonfirmasi Penghuni
              </span>
            )}
          </div>
          <h2 className="text-base font-bold text-gray-900">{complaint.title}</h2>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-cream-100 rounded-xl text-gray-400 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Category & Status */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold ${cat.color}`}>
          <CatIcon className="w-3.5 h-3.5" />
          {cat.label}
        </span>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold ${stat.color}`}>
          <StatIcon className="w-3.5 h-3.5" />
          {stat.label}
        </span>
        {complaint.estimatedCompletion && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            <Clock className="w-3.5 h-3.5" />
            Estimasi: {complaint.estimatedCompletion}
          </span>
        )}
      </div>

      {/* Resident Info */}
      <div className="bg-cream-50 rounded-2xl p-4 border border-cream-200 space-y-2">
        <h4 className="text-xs font-bold text-gray-700 mb-2">Informasi Pelapor</h4>
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
          <div>
            <span className="text-gray-400 block text-[10px] font-semibold">Nama</span>
            <span className="font-semibold text-gray-900">{complaint.residentName}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] font-semibold">Unit</span>
            <span className="font-semibold text-gray-900">{complaint.unit} - {complaint.tower}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] font-semibold">Kontak</span>
            <span className="font-semibold text-gray-900">{complaint.residentPhone}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] font-semibold">Status Hunian</span>
            <span className="font-semibold text-gray-900">{complaint.occupancyRole}</span>
          </div>
          <div className="col-span-2">
            <span className="text-gray-400 block text-[10px] font-semibold">Waktu Lapor</span>
            <span className="font-semibold text-gray-900">{complaint.createdAt}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <h4 className="text-xs font-bold text-gray-700 mb-2">Deskripsi Masalah</h4>
        <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 rounded-xl p-3 border border-gray-100">
          {complaint.description}
        </p>
      </div>

      {/* Photo */}
      {complaint.photoUrl && (
        <div>
          <h4 className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5" />
            Foto Lampiran
          </h4>
          <div className="rounded-2xl overflow-hidden border border-cream-200">
            <img
              src={complaint.photoUrl}
              alt="Foto pengaduan"
              className="w-full h-48 object-cover"
            />
          </div>
        </div>
      )}

      {/* Notes */}
      {complaint.notes && (
        <div>
          <h4 className="text-xs font-bold text-gray-700 mb-2">Catatan Terkini</h4>
          <p className="text-xs text-gray-600 bg-amber-50 rounded-xl p-3 border border-amber-100 leading-relaxed">
            {complaint.notes}
          </p>
        </div>
      )}

      {/* Timeline Progres Perbaikan */}
      {complaint.progressLogs && complaint.progressLogs.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-gray-700 mb-2">Riwayat Progres Perbaikan</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {complaint.progressLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-[11px] bg-cream-50/70 p-2.5 rounded-xl border border-cream-200">
                <span className="w-2 h-2 rounded-full bg-[#8B6914] mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-gray-800">{log.actor}</span>
                    <span className="text-[10px] text-gray-400">{log.time}</span>
                  </div>
                  <p className="text-gray-600 mt-0.5">{log.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Controls */}
      <div className="border-t border-cream-200 pt-4 space-y-3">
        <h4 className="text-xs font-bold text-gray-700">Tindakan Pengelola &amp; Update Progres ke Penghuni</h4>

        {/* Assign Technician */}
        <div>
          <label className="text-[10px] font-semibold text-gray-400 block mb-1">Tugaskan Teknisi</label>
          <div className="relative">
            <select
              value={complaint.assignedTechnician || 'Belum Ditugaskan'}
              onChange={(e) => onTechnicianChange(complaint.id, e.target.value)}
              className="w-full appearance-none pl-3 pr-8 py-2.5 text-xs bg-cream-50 border border-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C4A265]/40 focus:border-[#C4A265] font-semibold text-gray-700 cursor-pointer"
            >
              {technicianOptions.map((tech) => (
                <option key={tech} value={tech}>{tech}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Form Update Progres Perbaikan & Estimasi */}
        <form onSubmit={submitProgress} className="p-3 bg-cream-50/80 rounded-2xl border border-cream-200 space-y-2.5">
          <label className="text-[10px] font-bold text-[#8B6914] block">
            Kirim Pembaruan Progres ke Penghuni
          </label>
          <input
            type="text"
            placeholder="Estimasi selesai (contoh: Hari ini, 16:00 WIB)"
            value={progressEta}
            onChange={(e) => setProgressEta(e.target.value)}
            className="w-full p-2 text-xs bg-white border border-cream-300 rounded-xl focus:outline-none"
          />
          <textarea
            rows={2}
            placeholder="Contoh: Teknisi sedang mengganti seal karet pipa dan mengecek tekanan air..."
            value={progressNote}
            onChange={(e) => setProgressNote(e.target.value)}
            className="w-full p-2 text-xs bg-white border border-cream-300 rounded-xl focus:outline-none"
          />
          <button
            type="submit"
            className="w-full py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition-all"
          >
            Simpan &amp; Tampilkan Progres ke Penghuni
          </button>
        </form>

        {/* Change Status */}
        <div>
          <label className="text-[10px] font-semibold text-gray-400 block mb-1">Ubah Status</label>
          <div className="flex gap-2">
            {complaint.status !== 'baru' && (
              <button
                onClick={() => onStatusChange(complaint.id, 'baru')}
                className="flex-1 px-3 py-2 text-xs font-semibold rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-all"
              >
                Tandai Baru
              </button>
            )}
            {complaint.status !== 'proses' && (
              <button
                onClick={() => onStatusChange(complaint.id, 'proses')}
                className="flex-1 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-all"
              >
                Proses Tangani
              </button>
            )}
            {complaint.status !== 'selesai' && (
              <button
                onClick={() => onStatusChange(complaint.id, 'selesai')}
                className="flex-1 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all"
              >
                Tandai Selesai
              </button>
            )}
          </div>
        </div>

        {/* Contact Button */}
        <a
          href={`tel:${complaint.residentPhone}`}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#8B6914] hover:bg-[#A88642] text-white text-xs font-semibold rounded-xl transition-all shadow-sm active:scale-95"
        >
          <Phone className="w-3.5 h-3.5" />
          Hubungi {complaint.residentName}
        </a>
      </div>
    </div>
  )
}
