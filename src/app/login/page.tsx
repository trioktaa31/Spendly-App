'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, Building2, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Demo mode - bypass Supabase auth
    if (email === 'demo@spendly.id') {
      document.cookie = 'spendly_demo=true; path=/; max-age=86400'
      localStorage.setItem('spendly_demo', 'true')
      localStorage.setItem('spendly_user', JSON.stringify({
        name: 'Okta',
        email: 'demo@spendly.id',
        unit: 'A-12/05',
      }))
      router.push('/')
      router.refresh()
      return
    }

    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (authError) {
        setError('Email atau password salah')
      } else {
        router.push('/')
        router.refresh()
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Decorative Panel */}
      {/* Left Decorative Panel with Real Apartment Photography */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#1E170F]"
      >
        {/* Real Luxury Residence Image */}
        <Image
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=85"
          alt="Veloura Residence Luxury Condominium"
          fill
          className="object-cover object-center opacity-45 scale-105"
          priority
        />
        {/* Warm gold / dark vignette overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A130B] via-[#2A1D0D]/60 to-[#1A130B]/90" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#C4A265]/20 backdrop-blur-md border border-[#C4A265]/40 flex items-center justify-center text-[#C4A265]">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-wider text-white">VELOURA</h2>
                <p className="text-[10px] tracking-[0.3em] text-[#C4A265]">RESIDENCE</p>
              </div>
            </div>
          </div>

          {/* Center content */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full mb-6">
              <span className="w-7 h-7 bg-[#C4A265] text-[#251C06] rounded-lg flex items-center justify-center font-extrabold text-xs">S</span>
              <span className="font-semibold text-sm text-white">Spendly Portal Penghuni</span>
            </div>
            <h1 className="text-4xl font-extrabold mb-4 leading-tight text-white drop-shadow-md">
              Kelola tagihan<br />apartemenmu<br />dengan mudah.
            </h1>
            <p className="text-stone-300 text-base max-w-md leading-relaxed">
              Pantau pemakaian listrik &amp; air, bayar tagihan via Virtual Account, dan terima notifikasi paket tiba langsung di ponsel Anda.
            </p>
          </div>

          {/* Bottom badge */}
          <div className="p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 max-w-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#C4A265]/20 flex items-center justify-center text-[#C4A265] flex-shrink-0 font-bold">
              ✓
            </div>
            <div className="text-xs">
              <p className="font-bold text-white">Akses Hunian Eksklusif</p>
              <p className="text-stone-300">Terhubung langsung dengan tim Building Management</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Login Form Panel */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-cream-50"
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <Building2 className="w-8 h-8 text-primary-600" />
            <div>
              <h2 className="text-lg font-bold text-primary-600 tracking-wider">VELOURA</h2>
              <p className="text-[10px] tracking-[0.3em] text-gray-400">RESIDENCE</p>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Selamat Datang 👋</h1>
          <p className="text-gray-500 mb-8">Masuk ke akun Spendly kamu</p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  className="w-full pl-12 pr-12 py-3.5 bg-white border border-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900 placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember me & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-600">Ingat saya</span>
              </label>
              <button type="button" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                Lupa password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-primary-600 to-brown-300 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Masuk
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-cream-300" />
            <span className="text-sm text-gray-400">atau masuk dengan</span>
            <div className="flex-1 h-px bg-cream-300" />
          </div>

          {/* Google Login */}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3.5 bg-white border border-cream-300 rounded-xl font-medium text-gray-700 hover:bg-cream-100 transition-all flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Masuk dengan Google
          </button>

          {/* Sign up link */}
          <p className="text-center mt-8 text-sm text-gray-500">
            Belum punya akun?{' '}
            <button className="text-primary-600 hover:text-primary-700 font-semibold">
              Daftar
            </button>
          </p>

          {/* Demo hint */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-xs text-blue-600 text-center">
              🎯 <strong>Demo Mode:</strong> Gunakan email <code className="bg-blue-100 px-1.5 py-0.5 rounded">demo@spendly.id</code> dengan password apapun
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
