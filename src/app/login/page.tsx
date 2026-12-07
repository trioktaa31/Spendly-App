'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  ArrowRight,
  ShieldCheck,
  User,
  CheckCircle2,
  Sparkles,
  Zap,
  Receipt,
  Layers,
} from 'lucide-react'
import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const [role, setRole] = useState<'resident' | 'admin'>('resident')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [unitNumber, setUnitNumber] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const router = useRouter()

  const handleRoleSwitch = (nextRole: 'resident' | 'admin') => {
    setRole(nextRole)
    setError('')
    setSuccessMsg('')
    if (nextRole === 'admin') {
      setAuthMode('signin')
    }
  }

  // Handle Sign Up khusus Penghuni
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!fullName.trim() || !unitNumber.trim() || !email.trim() || password.length < 6) {
      setError('Mohon lengkapi nama, nomor unit, email, dan password minimal 6 karakter.')
      return
    }

    try {
      const savedRaw = localStorage.getItem('spendly_registered_users')
      const registered: Array<{
        name: string
        unit: string
        email: string
        password: string
        role: 'resident'
      }> = savedRaw ? JSON.parse(savedRaw) : []

      const normalizedEmail = email.trim().toLowerCase()
      if (registered.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        setError('Email tersebut sudah terdaftar. Silakan langsung Sign In.')
        return
      }

      const updated = [
        ...registered,
        {
          name: fullName.trim(),
          unit: unitNumber.trim().toUpperCase(),
          email: normalizedEmail,
          password,
          role: 'resident' as const,
        },
      ]
      localStorage.setItem('spendly_registered_users', JSON.stringify(updated))

      setAuthMode('signin')
      setPassword('')
      setSuccessMsg('Pendaftaran akun penghuni berhasil! Silakan Sign In dengan email dan password Anda.')
    } catch {
      setError('Gagal menyimpan pendaftaran akun.')
    }
  }

  // Handle standard Sign In form
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMsg('')

    const normalizedEmail = email.trim().toLowerCase()

    // Demo credentials check
    if (
      (role === 'resident' && normalizedEmail === 'demo@spendly.id') ||
      (role === 'admin' && normalizedEmail === 'admin@spendly.id')
    ) {
      handleQuickDemo(role)
      return
    }

    // Check registered resident accounts in localStorage
    if (role === 'resident') {
      try {
        const savedRaw = localStorage.getItem('spendly_registered_users')
        const registered: Array<{
          name: string
          unit: string
          email: string
          password: string
          role: 'resident'
        }> = savedRaw ? JSON.parse(savedRaw) : []

        const matched = registered.find(
          (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
        )
        if (matched) {
          document.cookie = 'spendly_demo=true; path=/; max-age=86400'
          document.cookie = 'spendly_role=resident; path=/; max-age=86400'
          localStorage.setItem('spendly_demo', 'true')
          localStorage.setItem(
            'spendly_user',
            JSON.stringify({
              name: matched.name,
              role: 'resident',
              email: matched.email,
              unit: matched.unit,
            })
          )
          router.push('/')
          router.refresh()
          return
        }
      } catch {}
    }

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })
      if (authError) {
        setError(
          role === 'resident'
            ? 'Email atau password tidak sesuai. Belum punya akun? Klik Sign Up terlebih dahulu.'
            : 'Email atau password admin tidak sesuai.'
        )
      } else {
        document.cookie = 'spendly_demo=true; path=/; max-age=86400'
        document.cookie = `spendly_role=${role}; path=/; max-age=86400`
        router.push(role === 'admin' ? '/admin' : '/')
        router.refresh()
      }
    } catch {
      setError(
        role === 'resident'
          ? 'Email atau password tidak sesuai. Silakan Sign Up terlebih dahulu atau gunakan Mode Demo.'
          : 'Email atau password admin tidak sesuai. Silakan gunakan Mode Demo.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Quick 1-click Demo Entry
  const handleQuickDemo = (targetRole: 'resident' | 'admin') => {
    document.cookie = 'spendly_demo=true; path=/; max-age=86400'
    document.cookie = `spendly_role=${targetRole}; path=/; max-age=86400`

    if (targetRole === 'admin') {
      localStorage.setItem('spendly_demo', 'true')
      localStorage.setItem(
        'spendly_user',
        JSON.stringify({
          name: 'Administrator',
          role: 'admin',
          email: 'admin@spendly.id',
        })
      )
      router.push('/admin')
    } else {
      localStorage.setItem('spendly_demo', 'true')
      localStorage.setItem(
        'spendly_user',
        JSON.stringify({
          name: 'Okta',
          role: 'resident',
          email: 'demo@spendly.id',
          unit: 'A-12/05',
        })
      )
      router.push('/')
    }
    router.refresh()
  }

  return (
    <div className="min-h-screen flex bg-[#F4EFE6]">
      {/* Left Decorative Panel with Apartment Photography */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#1E170F]"
      >
        <Image
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=85"
          alt="Veloura Residence Luxury Condominium"
          fill
          className="object-cover object-center opacity-40 scale-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#150F09] via-[#22170D]/70 to-[#150F09]/90" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C4A265]/20 backdrop-blur-md border border-[#C4A265]/40 flex items-center justify-center text-[#C4A265] shadow-lg">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-wider text-white">VELOURA</h2>
              <p className="text-[10px] tracking-[0.3em] text-[#C4A265]">RESIDENCE</p>
            </div>
          </div>

          {/* Center Copy */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full">
              <span className="w-6 h-6 bg-[#C4A265] text-[#251C06] rounded-lg flex items-center justify-center font-extrabold text-xs">
                S
              </span>
              <span className="font-semibold text-xs text-white">Spendly Integrated Portal</span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight text-white drop-shadow-md">
              Satu Portal untuk<br />Penghuni &amp; Pengelola Apartemen.
            </h1>

            <p className="text-stone-300 text-sm max-w-md leading-relaxed">
              Platform hunian terpadu: warga dapat memantau tagihan dan kiriman paket, sedangkan
              pengelola gedung dapat menerbitkan tagihan, input meteran, dan memverifikasi
              pembayaran.
            </p>
          </div>

          {/* Dynamic Badge according to Role */}
          <div className="p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 max-w-md flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#C4A265]/20 flex items-center justify-center text-[#C4A265] flex-shrink-0 font-bold">
              {role === 'resident' ? <User className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div className="text-xs">
              <p className="font-bold text-white">
                {role === 'resident' ? 'Gerbang Masuk Penghuni' : 'Gerbang Masuk Administrator'}
              </p>
              <p className="text-stone-300 text-[11px]">
                {role === 'resident'
                  ? 'Akses ke unit hunian, tagihan bulanan & paket'
                  : 'Akses ke rekap keuangan, input meter & verifikasi tagihan'}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Login / Gateway Panel */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10"
      >
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-[#8B6914] text-white flex items-center justify-center font-bold">
              S
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 tracking-wider">VELOURA</h2>
              <p className="text-[10px] tracking-[0.2em] text-[#8B6914]">RESIDENCE</p>
            </div>
          </div>

          {/* PORTAL ROLE SWITCHER TAB */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block text-center">
              Pilih Akses Masuk Portal
            </span>
            <div className="grid grid-cols-2 p-1.5 bg-cream-300/60 rounded-2xl border border-cream-400/50">
              <button
                type="button"
                onClick={() => handleRoleSwitch('resident')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${
                  role === 'resident'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <User className="w-4 h-4 text-[#8B6914]" />
                <span>Portal Penghuni</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${
                  role === 'admin'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#8B6914]" />
                <span>Portal Admin</span>
              </button>
            </div>
          </div>

          {/* Header Title */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              {role === 'resident'
                ? authMode === 'signup'
                  ? 'Daftar Akun Penghuni 📝'
                  : 'Selamat Datang, Penghuni 👋'
                : 'Panel Manajemen Gedung 🏢'}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {role === 'resident'
                ? authMode === 'signup'
                  ? 'Buat akun baru menggunakan Gmail dan nomor unit apartemen Anda'
                  : 'Masuk untuk mengelola tagihan unit apartemen Anda'
                : 'Masuk sebagai staf atau pengelola untuk mengontrol operasional gedung'}
            </p>
          </div>

          {/* Sign In / Sign Up Switcher khusus Penghuni */}
          {role === 'resident' && (
            <div className="grid grid-cols-2 p-1 bg-cream-200/80 rounded-xl border border-cream-300/70 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin')
                  setError('')
                }}
                className={`py-2 rounded-lg transition-all ${
                  authMode === 'signin'
                    ? 'bg-[#8B6914] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign In (Masuk)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup')
                  setError('')
                  setSuccessMsg('')
                }}
                className={`py-2 rounded-lg transition-all ${
                  authMode === 'signup'
                    ? 'bg-[#8B6914] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign Up (Daftar)
              </button>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ONE-CLICK INSTANT DEMO ENTRY BUTTON */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Akses Cepat Langsung (1-Klik)
              </span>
              <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full font-semibold">
                Demo
              </span>
            </div>

            {role === 'resident' ? (
              <button
                type="button"
                onClick={() => handleQuickDemo('resident')}
                className="w-full py-3 bg-gradient-to-r from-[#8B6914] to-[#C4A265] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Masuk sebagai Penghuni (Okta - Unit A-12/05)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="w-full py-3 bg-gradient-to-r from-[#332717] to-[#8B6914] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Masuk sebagai Administrator (Building Management)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-cream-300" />
            <span className="text-[11px] text-gray-400 font-semibold uppercase">
              atau masuk dengan akun
            </span>
            <div className="flex-1 h-px bg-cream-300" />
          </div>

          {/* Login / Sign Up Form */}
          <form onSubmit={role === 'resident' && authMode === 'signup' ? handleSignUp : handleLogin} className="space-y-4 text-xs">
            {role === 'resident' && authMode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-700 block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Okta"
                    required
                    className="w-full px-3.5 py-3 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B6914] text-gray-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-700 block mb-1">Nomor Unit</label>
                  <input
                    type="text"
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    placeholder="Contoh: A-12/05"
                    required
                    className="w-full px-3.5 py-3 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B6914] text-gray-900"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="font-semibold text-gray-700 block mb-1">
                {role === 'resident' ? 'Email / Gmail' : 'Email Terdaftar'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'resident' ? 'nama@gmail.com atau demo@spendly.id' : 'admin@spendly.id'}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B6914] text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-gray-700 block mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'signup' ? 'Minimal 6 karakter' : 'Masukkan password'}
                  required
                  className="w-full pl-10 pr-10 py-3 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8B6914] text-gray-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-white border border-cream-400 text-gray-800 rounded-xl font-bold hover:bg-cream-100 transition-all flex items-center justify-center gap-2"
            >
              {loading
                ? 'Memproses...'
                : role === 'resident' && authMode === 'signup'
                ? 'Sign Up — Daftar Akun Penghuni'
                : 'Sign In — Masuk'}
            </button>
          </form>

          {/* Quick Features Checklist */}
          <div className="pt-2 border-t border-cream-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
              {role === 'resident' ? 'Fitur Penghuni Tersedia:' : 'Fitur Admin Tersedia:'}
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
              {role === 'resident' ? (
                <>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Cek Tagihan &amp; VA
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Grafik Listrik &amp; Air
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Notifikasi GoFood/Kurir
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Lapor Kendala Teknisi
                  </span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8B6914]" /> Input Meter Air/Listrik
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8B6914]" /> Terbitkan Tagihan Unit
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8B6914]" /> Verifikasi Transaksi VA
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8B6914]" /> Buat Pengumuman &amp; Laporan
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
