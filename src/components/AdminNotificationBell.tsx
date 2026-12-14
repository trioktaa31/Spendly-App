'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, CheckSquare, MessageSquareWarning, Megaphone, CheckCheck } from 'lucide-react'
import { dummyVerificationList, dummyComplaints, dummyAdminAnnouncements } from '@/lib/dummy-admin-data'

interface AdminNotifItem {
  id: string
  title: string
  desc: string
  href: string
  type: 'verifikasi' | 'pengaduan' | 'pengumuman'
}

export default function AdminNotificationBell() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [items, setItems] = useState<AdminNotifItem[]>([])
  const [dismissed, setDismissed] = useState(false)

  const loadAdminNotifications = () => {
    const nextItems: AdminNotifItem[] = []

    try {
      const savedVerif = localStorage.getItem('spendly_verification_list')
      const verifList = savedVerif ? JSON.parse(savedVerif) : dummyVerificationList
      const pendingVerif = verifList.filter(
        (v: any) => !v.awaitingPayment && (v.status === 'menunggu' || v.status === 'gagal')
      )
      if (pendingVerif.length > 0) {
        nextItems.push({
          id: 'notif-verif',
          title: `${pendingVerif.length} Pembayaran Perlu Verifikasi`,
          desc: `Terdapat transaksi menunggu/gagal (terbaru: Unit ${pendingVerif[0].unit}).`,
          href: '/admin/verifikasi',
          type: 'verifikasi',
        })
      }
    } catch {}

    try {
      const savedComp = localStorage.getItem('spendly_complaints')
      const compList = savedComp ? JSON.parse(savedComp) : dummyComplaints
      const newComp = compList.filter((c: any) => c.status === 'baru')
      if (newComp.length > 0) {
        nextItems.push({
          id: 'notif-comp',
          title: `${newComp.length} Pengaduan Baru`,
          desc: `Laporan masuk dari Unit ${newComp[0].unit}: ${newComp[0].title || newComp[0].category}.`,
          href: '/admin/pengaduan',
          type: 'pengaduan',
        })
      }
    } catch {}

    try {
      const savedAnn = localStorage.getItem('spendly_announcements')
      const annList = savedAnn ? JSON.parse(savedAnn) : dummyAdminAnnouncements
      const drafts = annList.filter((a: any) => a.status === 'draf')
      if (drafts.length > 0) {
        nextItems.push({
          id: 'notif-ann',
          title: `${drafts.length} Draf Pengumuman`,
          desc: `Siap untuk diterbitkan ke penghuni.`,
          href: '/admin/pengumuman',
          type: 'pengumuman',
        })
      }
    } catch {}

    setItems(nextItems)
  }

  useEffect(() => {
    loadAdminNotifications()
    window.addEventListener('storage', loadAdminNotifications)
    window.addEventListener('focus', loadAdminNotifications)
    return () => {
      window.removeEventListener('storage', loadAdminNotifications)
      window.removeEventListener('focus', loadAdminNotifications)
    }
  }, [])

  const badgeCount = dismissed ? 0 : items.length

  const renderIcon = (type: AdminNotifItem['type']) => {
    if (type === 'verifikasi') return <CheckSquare className="w-4 h-4 text-[#8B6914]" />
    if (type === 'pengaduan') return <MessageSquareWarning className="w-4 h-4 text-red-600" />
    return <Megaphone className="w-4 h-4 text-blue-600" />
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev)
          setDismissed(false)
        }}
        className="relative p-2.5 bg-white rounded-xl border border-cream-300 shadow-sm cursor-pointer hover:bg-cream-50 transition-colors"
        aria-label="Notifikasi Admin"
      >
        <Bell className="w-4 h-4 text-gray-600" />
        {badgeCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center">
            {badgeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-cream-300 shadow-xl z-50 overflow-hidden">
          <div className="p-3.5 border-b border-cream-200 flex items-center justify-between bg-cream-50/70">
            <span className="text-xs font-bold text-gray-900">
              Notifikasi Pengelola {items.length > 0 ? `(${items.length})` : ''}
            </span>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="text-[11px] font-semibold text-[#8B6914] hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Tandai dibaca
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-cream-100">
            {items.length === 0 ? (
              <div className="p-5 text-center text-xs text-gray-400">
                Semua tugas &amp; notifikasi telah diselesaikan.
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    router.push(item.href)
                  }}
                  className="w-full text-left p-3.5 hover:bg-cream-50 transition-colors flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-xl bg-cream-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {renderIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900">{item.title}</p>
                    <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
