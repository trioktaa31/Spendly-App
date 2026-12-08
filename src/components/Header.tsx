'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, Receipt, CheckCheck } from 'lucide-react'
import { dummyResident } from '@/lib/dummy-data'

interface ResidentNotif {
  id: string
  type?: string
  title: string
  message: string
  period?: string
  amount?: number
  time: string
  read: boolean
}

export default function Header() {
  const resident = dummyResident
  const router = useRouter()
  const [notifications, setNotifications] = useState<ResidentNotif[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const loadNotifications = () => {
    try {
      const saved = localStorage.getItem('spendly_resident_notifications')
      if (saved) {
        setNotifications(JSON.parse(saved))
      }
    } catch {}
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
    const updated = notifications.map((n) => ({ ...n, read: true }))
    setNotifications(updated)
    localStorage.setItem('spendly_resident_notifications', JSON.stringify(updated))
    window.dispatchEvent(new Event('storage'))
  }

  const handleClickNotif = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    setNotifications(updated)
    localStorage.setItem('spendly_resident_notifications', JSON.stringify(updated))
    window.dispatchEvent(new Event('storage'))
    setIsOpen(false)
    router.push('/tagihan')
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
          aria-label="Notifikasi"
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
                Notifikasi {unreadCount > 0 ? `(${unreadCount} baru)` : ''}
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
                  Belum ada notifikasi tagihan baru.
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleClickNotif(n.id)}
                    className={`w-full text-left p-3.5 hover:bg-cream-50 transition-colors flex items-start gap-3 ${
                      !n.read ? 'bg-amber-50/60' : ''
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-[#8B6914] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-gray-900 truncate">{n.title}</p>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">{n.message}</p>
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
