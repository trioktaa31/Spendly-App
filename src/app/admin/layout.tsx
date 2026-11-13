import AdminSidebar from '@/components/AdminSidebar'
import { Bell } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F4EFE6]">
      <AdminSidebar />
      <div className="flex-1 lg:p-8 p-4 pt-20 lg:pt-8 overflow-x-hidden">
        {/* Top Header bar for admin */}
        <header className="hidden lg:flex items-center justify-between mb-8 pb-4 border-b border-cream-300/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-gray-500">
                Sistem Pengelola Gedung · Veloura Residence
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Tower A, B, C, D (Total 150 Unit Terdaftar)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 bg-white rounded-xl border border-cream-300 shadow-sm cursor-pointer hover:bg-cream-50">
              <Bell className="w-4 h-4 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </div>
            <div className="flex items-center gap-2.5 pl-2 border-l border-cream-300">
              <div className="w-8 h-8 rounded-full bg-[#8B6914] text-white flex items-center justify-center font-bold text-xs">
                A
              </div>
              <div className="text-xs">
                <span className="font-bold text-gray-900 block leading-tight">Administrator</span>
                <span className="text-[10px] text-gray-500">Finance &amp; Building</span>
              </div>
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  )
}
