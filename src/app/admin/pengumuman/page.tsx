'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell,
  Wrench,
  AlertTriangle,
  Calendar,
  Sparkles,
  CheckCircle2,
  Trash2,
  Edit2,
  Send,
  Save,
} from 'lucide-react'
import { dummyAdminAnnouncements } from '@/lib/dummy-admin-data'

export default function KelolaPengumumanPage() {
  const [announcements, setAnnouncements] = useState(dummyAdminAnnouncements)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Maintenance')
  const [content, setContent] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('spendly_announcements')
    if (saved) {
      try {
        setAnnouncements(JSON.parse(saved))
      } catch (e) {}
    }
  }, [])

  const handlePublish = (status: 'terbit' | 'draf') => {
    if (!title || !content) return

    const newAnn = {
      id: `ann-${Date.now()}`,
      title,
      category,
      status,
      date: status === 'terbit' ? `Terbit Hari Ini` : `Disimpan Hari Ini`,
      content,
    }

    const updated = [newAnn, ...announcements]
    const remainingDrafts = updated.filter(a => a.status === 'draf').length
    localStorage.setItem('spendly_announcements', JSON.stringify(updated))
    localStorage.setItem('spendly_draft_count', String(remainingDrafts))

    setAnnouncements(updated)
    setTitle('')
    setContent('')
    setToastMessage(
      status === 'terbit'
        ? 'Pengumuman berhasil diterbitkan dan langsung tampil di dashboard seluruh penghuni!'
        : 'Pengumuman disimpan sebagai draf.'
    )
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handlePublishDraft = (id: string) => {
    const updated = announcements.map((a) =>
      a.id === id ? { ...a, status: 'terbit' as const, date: 'Terbit Hari Ini' } : a
    )
    const remainingDrafts = updated.filter(a => a.status === 'draf').length
    localStorage.setItem('spendly_announcements', JSON.stringify(updated))
    localStorage.setItem('spendly_draft_count', String(remainingDrafts))

    setAnnouncements(updated)
    setToastMessage('Draf pengumuman berhasil diterbitkan!')
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleDelete = (id: string) => {
    const updated = announcements.filter((a) => a.id !== id)
    const remainingDrafts = updated.filter(a => a.status === 'draf').length
    localStorage.setItem('spendly_announcements', JSON.stringify(updated))
    localStorage.setItem('spendly_draft_count', String(remainingDrafts))

    setAnnouncements(updated)
  }

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Kelola Pengumuman</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Tulis dan atur pengumuman resmi gedung untuk pemilik dan penghuni unit.
        </p>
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

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Daftar Pengumuman (3 cols) */}
        <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Daftar pengumuman</h3>
            <span className="text-xs text-gray-400">{announcements.length} item</span>
          </div>

          <div className="space-y-3">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-cream-200 hover:border-cream-300 bg-cream-50/40 transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                      {item.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        item.status === 'terbit'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    {item.status === 'draf' && (
                      <button
                        onClick={() => handlePublishDraft(item.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
                      >
                        Terbitkan
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setTitle(item.title)
                        setContent(item.content)
                        setCategory(item.category)
                      }}
                      className="px-2.5 py-1 bg-white border border-cream-300 rounded-lg text-gray-700 hover:bg-cream-100 font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="px-2.5 py-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-semibold"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <h4 className="font-bold text-sm text-gray-900">{item.title}</h4>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{item.content}</p>

                <p className="text-[11px] text-gray-400 pt-1">{item.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Buat Pengumuman Baru (2 cols) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Buat pengumuman baru</h3>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">Judul</label>
              <input
                type="text"
                placeholder="Tulis judul pengumuman..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white focus:outline-none"
              >
                <option value="Maintenance">Maintenance</option>
                <option value="Pembayaran">Pembayaran</option>
                <option value="Info">Info Umum</option>
                <option value="Urgent">Penting / Urgent</option>
                <option value="Kegiatan">Kegiatan / Event</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">
                Isi pengumuman
              </label>
              <textarea
                rows={5}
                placeholder="Tulis isi pengumuman lengkap di sini..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-cream-300 bg-white focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-6">
            <button
              type="button"
              onClick={() => handlePublish('draf')}
              className="flex-1 py-2.5 bg-cream-100 hover:bg-cream-200 border border-cream-300 text-gray-700 text-xs font-semibold rounded-xl transition-colors"
            >
              Simpan draf
            </button>
            <button
              type="button"
              onClick={() => handlePublish('terbit')}
              className="flex-1 py-2.5 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white text-xs font-semibold rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              Terbitkan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
