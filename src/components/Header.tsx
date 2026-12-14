'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, Receipt, Package, Wrench, Megaphone, CheckCheck } from 'lucide-react'
import { dummyResident } from '@/lib/dummy-data'
import { STORAGE_KEYS, RESIDENT_DEMO_UNIT } from '@/lib/sync-storage'

interface ResidentNotif {
  id: string
  type: 'bill' | 'package' | 'complaint' | 'announcement'
  title: string
  message: string
  href: string
  time: string
  read: boolean
}

export default function Header() {
  const resident = dummyResident
  const router = useRouter()
  const [notifications, setNotifications] = useState<ResidentNotif[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const loadNotifications = () => {
    const collected: ResidentNotif[] = []

    // 1. Notifikasi tagihan & pengingat khusus unit penghuni (A-12/05)
    try {
      const saved = localStorage.getItem('spendly_resident_notifications')
      if (saved) {
        const parsed = JSON.parse(saved)
        parsed
          .filter((n: any) => !n.unit || n.unit === RESIDENT_DEMO_UNIT)
          .forEach((n: any) => {
            collected.push({
              id: n.id,
              type: 'bill',
              title: n.title,
              message: n.message,
              href: '/tagihan',
              time: n.time || 'Baru saja',
              read: !!n.read,
            })
          })
      }
    } catch {}

    // 2. Paket di lobby untuk unit penghuni
    try {
      const savedPkgs = localStorage.getItem(STORAGE_KEYS.PACKAGES)
      if (savedPkgs) {
        const pkgs = JSON.parse(savedPkgs).filter(
          (p: any) => p.unit === RESIDENT_DEMO_UNIT && p.status === 'di_lobby'
        )
        if (pkgs.length > 0) {
          collected.push({
            id: 'notif-pkg-lobby',
            type: 'package',
            title: `${pkgs.length} Paket Menunggu di Lobby`,
            message: `Paket ${pkgs[0].courier || 'Kurir'} (${pkgs[0].item || 'Kiriman'}) siap diambil di resepsionis.`,
            href: '/paket',
            time: pkgs[0].arrivedAt || 'Hari ini',
            read: localStorage.getItem('spendly_res_notif_read_pkg') === 'true',
          })
        }
      }
    } catch {}

    // 3. Progres perbaikan pengaduan unit penghuni
    try {
      const savedComp = localStorage.getItem(STORAGE_KEYS.COMPLAINTS)
      if (savedComp) {
        const active = JSON.parse(savedComp).filter(
          (c: any) => c.unit === RESIDENT_DEMO_UNIT && c.status === 'proses'
        )
        if (active.length > 0) {
          collected.push({
            id: 'notif-comp-progress',
            type: 'complaint',
            title: `Update Perbaikan: ${active[0].title || active[0].category}`,
            message: `Teknisi ${active[0].technician || 'sedang menangani'} laporan Anda.`,
            href: '/info-apartemen',
            time: active[0].updatedAt || 'Hari ini',
            read: localStorage.getItem('spendly_res_notif_read_comp') === 'true',
          })
        }
      }
    } catch {}

    // 4. Pengumuman terbaru yang diterbitkan
    try {
      const savedAnn = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)
      if (savedAnn) {
        const published = JSON.parse(savedAnn).filter((a: any) => a.status === 'terbit')
        if (published.length > 0) {
          collected.push({
            id: `notif-ann-${published[0].id}`,
            type: 'announcement',
            title: `Pengumuman: ${published[0].title}`,
            message: published[0].content,
            href: '/info-apartemen',
            time: published[0].date || 'Terbaru',
            read: localStorage.getItem('spendly_res_notif_read_ann') === published[0].id,
          })
        }
      }
    } catch {}

    setNotifications(collected)
  }

  useEffect(() => {
    loadNotifications()
    window.addEventListener('storage', loadNotifications)
    window.addEventListener('focus', loadNotifications)
    return () => {
      window.removeEventListener('storage', loadNotifications)
      window.removeEventListener('focus', loadNotifications)
    }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = () => {
    try {
      const saved = localStorage.getItem('spendly_resident_notifications')
      if (saved) {
        const updated = JSON.parse(saved).map((n: any) => ({ ...n, read: true }))
        localStorage.setItem('spendly_resident_notifications', JSON.stringify(updated))
      }
      localStorage.setItem('spendly_res_notif_read_pkg', 'true')
      localStorage.setItem('spendly_res_notif_read_comp', 'true')
      const annNotif = notifications.find((n) => n.type === 'announcement')
      if (annNotif) {
        localStorage.setItem('spendly_res_notif_read_ann', annNotif.id.replace('notif-ann-', ''))
      }
    } catch {}
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    window.dispatchEvent(new Event('storage'))
  }

  const handleClickNotif = (notif: ResidentNotif) => {
    if (notif.type === 'bill') {
      try {
        const saved = localStorage.getItem('spendly_resident_notifications')
        if (saved) {
          const updated = JSON.parse(saved).map((n: any) =>
            n.id === notif.id ? { ...n, read: true } : n
          )
          localStorage.setItem('spendly_resident_notifications', JSON.stringify(updated))
        }
      } catch {}
    } else if (notif.type === 'package') {
      localStorage.setItem('spendly_res_notif_read_pkg', 'true')
    } else if (notif.type === 'complaint') {
      localStorage.setItem('spendly_res_notif_read_comp', 'true')
    } else if (notif.type === 'announcement') {
      localStorage.setItem('spendly_res_notif_read_ann', notif.id.replace('notif-ann-', ''))
    }
    setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)))
    window.dispatchEvent(new Event('storage'))
    setIsOpen(false)
    router.push(notif.href)
  }

  const renderIcon = (type: ResidentNotif['type']) => {
    if (type === 'package') return <Package className="w-4 h-4 text-amber-700" />
    if (type === 'complaint') return <Wrench className="w-4 h-4 text-blue-600" />
    if (type === 'announcement') return <Megaphone className="w-4 h-4 text-emerald-700" />
    return <Receipt className="w-4 h-4 text-[#8B6914]" />
  }

  return (
    <header className="hidden lg:flex items-center justify-between mb-8 relative">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Halo, {resident.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Selamat datang di Spendly, kelola tagihan apartemenmu dengan mudah.
        </p>
      </div>
      <div className="flex items-center gap-4 relative">
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="relative p-3 bg-white rounded-xl border border-cream-300/50 hover:bg-cream-100 transition-all shadow-sm"
          aria-label="Notifikasi Penghuni"
        >
          <Bell className="w-5 h-5 text-gray-600" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 top-14 w-80 bg-white rounded-2xl border border-cream-300 shadow-xl z-50 overflow-hidden">
            <div className="p-3.5 border-b border-cream-200 flex items-center justify-between bg-cream-50/70">
              <span className="text-xs font-bold text-gray-900">
                Notifikasi Penghuni {unreadCount > 0 ? `(${unreadCount} baru)` : ''}
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-[#8B6914] hover:underline flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Tandai dibaca
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-cream-100">
              {notifications.length === 0 ? (
                <div className="p-5 text-center text-xs text-gray-400">
                  Belum ada notifikasi untuk unit Anda.
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleClickNotif(n)}
                    className={`w-full text-left p-3.5 hover:bg-cream-50 transition-colors flex items-start gap-3 ${
                      !n.read ? 'bg-amber-50/60' : ''
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-100/80 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {renderIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-gray-900 truncate">{n.title}</p>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">{n.time}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        <div className="w-11 h-11 bg-gradient-to-br from-primary-500 to-brown-300 rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-primary-500/20 cursor-pointer">
          {resident.name.charAt(0)}
        </div>
      </div>
    </header>
  )
}
