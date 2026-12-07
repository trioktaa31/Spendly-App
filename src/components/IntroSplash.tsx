'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Sparkles, ArrowRight } from 'lucide-react'

const INTRO_DURATION_MS = 5000

export default function IntroSplash({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [showIntro, setShowIntro] = useState<boolean | null>(null)
  const [progress, setProgress] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(5)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    // Tampilkan intro 5 detik saat pertama kali membuka website di sesi/tab ini
    const alreadySeen = sessionStorage.getItem('spendly_intro_seen') === 'true'
    if (alreadySeen) {
      setShowIntro(false)
      return
    }

    // Pastikan sesi baru selalu masuk ke halaman /login setelah intro 5 detik
    if (pathname !== '/login') {
      document.cookie = 'spendly_demo=; path=/; max-age=0'
      document.cookie = 'spendly_role=; path=/; max-age=0'
      router.replace('/login')
    }

    setShowIntro(true)

    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const pct = Math.min((elapsed / INTRO_DURATION_MS) * 100, 100)
      setProgress(pct)
      setSecondsLeft(Math.max(0, Math.ceil((INTRO_DURATION_MS - elapsed) / 1000)))

      if (elapsed >= INTRO_DURATION_MS) {
        sessionStorage.setItem('spendly_intro_seen', 'true')
        setShowIntro(false)
        if (window.location.pathname !== '/login') {
          router.replace('/login')
        }
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [pathname, router])

  // Animasi partikel emas & cahaya arsitektural 60fps di canvas
  useEffect(() => {
    if (!showIntro) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 36 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.5 + (i % 4) * 1.1,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.35 - Math.random() * 0.55,
      alpha: 0.2 + Math.random() * 0.5,
    }))

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Subtle golden light sweep
      const sweepX = ((time * 0.12) % (canvas.width + 400)) - 200
      const grad = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, canvas.height)
      grad.addColorStop(0, 'rgba(212, 175, 55, 0)')
      grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.08)')
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Floating gold dust bokeh
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.y < -10) {
          p.y = canvas.height + 10
          p.x = Math.random() * canvas.width
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`
        ctx.fill()
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [showIntro])

  const handleSkip = () => {
    sessionStorage.setItem('spendly_intro_seen', 'true')
    setShowIntro(false)
    if (window.location.pathname !== '/login') {
      router.replace('/login')
    }
  }

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="veloura-intro-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#1C160E] via-[#2B2113] to-[#120E08] text-white select-none"
          >
            {/* 60fps Canvas Light & Particles */}
            <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

            {/* Top Bar: Badge & Skip Button */}
            <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-medium text-amber-200">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>Veloura Residence • 00:0{secondsLeft}</span>
              </div>

              <button
                onClick={handleSkip}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-xs font-semibold text-white transition-all active:scale-95"
              >
                <span>Lewati Intro</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Centerpiece Cinematic Sequence */}
            <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-xl">
              {/* Architectural Skyline Reveal */}
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                className="mb-7 relative"
              >
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#D4AF37] via-[#C4A265] to-[#8B6914] p-[2px] shadow-2xl shadow-amber-500/25">
                  <div className="w-full h-full rounded-[22px] bg-[#1C160E]/90 flex items-center justify-center relative overflow-hidden">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent,rgba(212,175,55,0.22),transparent)]"
                    />
                    <Building2 className="w-11 h-11 text-amber-300 relative z-10" />
                  </div>
                </div>
              </motion.div>

              {/* Brand Title */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.9, ease: 'easeOut' }}
                className="space-y-2"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.25em] uppercase text-amber-300/90">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Selamat Datang di</span>
                </div>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#FFF8E7] via-[#F3D999] to-[#C4A265] bg-clip-text text-transparent">
                  Spendly
                </h1>
                <p className="text-sm sm:text-base font-medium text-amber-100/80">
                  Veloura Residence — Smart Apartment Management
                </p>
              </motion.div>

              {/* Animated Silhouette Skyline */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.85 }}
                animate={{ opacity: 0.9, scaleX: 1 }}
                transition={{ delay: 1.4, duration: 1.2, ease: 'easeOut' }}
                className="mt-8 flex items-end justify-center gap-2 h-14"
              >
                {[28, 44, 56, 38, 48, 32].map((h, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ height: 0 }}
                    animate={{ height: h }}
                    transition={{ delay: 1.5 + idx * 0.12, duration: 0.7, ease: 'easeOut' }}
                    className="w-4 rounded-t-md bg-gradient-to-t from-[#8B6914]/40 to-[#D4AF37]/80 border-t border-amber-300/60"
                  />
                ))}
              </motion.div>

              {/* Tagline */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.3, duration: 0.9 }}
                className="mt-5 text-xs text-amber-100/60 tracking-wide"
              >
                Menghubungkan penghuni &amp; pengelola dalam satu ekosistem terpadu...
              </motion.p>
            </div>

            {/* Bottom 5s Progress Bar */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[260px] sm:w-[340px] z-20 space-y-2">
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C4A265] via-[#F3D999] to-[#D4AF37] transition-[width] duration-75 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-[10px] text-amber-200/60 tracking-wider uppercase">
                Memuat Halaman Login...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Render halaman utama di belakangnya agar langsung siap saat intro selesai */}
      {children}
    </>
  )
}
