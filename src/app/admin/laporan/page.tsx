'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  AlertCircle,
  CheckCircle2,
  Send,
  X,
  MessageSquare,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react'
import { dummyDebtors, dummyUnits, dummyVerificationList } from '@/lib/dummy-admin-data'
import { formatRupiah } from '@/lib/utils'

interface ReportRow {
  jenis: 'IPL' | 'Air' | 'Listrik'
  fullLabel: string
  terbit: number
  terbayar: number
  tunggakan: number
  pct: number
}

interface DebtorItem {
  unit: string
  owner: string
  duration: string
  amount: number
}

const PERIOD_REPORT_DATA: Record<
  string,
  { paidUnits: number; unpaidUnits: number; rows: ReportRow[]; debtors: DebtorItem[] }
> = {
  'Desember 2026': {
    paidUnits: 118,
    unpaidUnits: 32,
    rows: [
      { jenis: 'IPL', fullLabel: 'Iuran Pemeliharaan Lingkungan (IPL)', terbit: 171000000, terbayar: 136800000, tunggakan: 34200000, pct: 80 },
      { jenis: 'Air', fullLabel: 'Pemakaian Air Bersih', terbit: 102400000, terbayar: 81920000, tunggakan: 20480000, pct: 80 },
      { jenis: 'Listrik', fullLabel: 'Pemakaian Listrik', terbit: 151600000, terbayar: 118248000, tunggakan: 33352000, pct: 78 },
    ],
    debtors: [
      { unit: 'C-08/02', owner: 'Dimas Pratama', duration: '4 bulan', amount: 11600000 },
      { unit: 'D-02/06', owner: 'Agus Santoso', duration: '3 bulan', amount: 5850000 },
      { unit: 'A-12/05', owner: 'Okta', duration: '1 bulan', amount: 2847306 },
    ],
  },
  'November 2026': {
    paidUnits: 108,
    unpaidUnits: 42,
    rows: [
      { jenis: 'IPL', fullLabel: 'Iuran Pemeliharaan Lingkungan (IPL)', terbit: 168400000, terbayar: 121200000, tunggakan: 47200000, pct: 72 },
      { jenis: 'Air', fullLabel: 'Pemakaian Air Bersih', terbit: 98150000, terbayar: 70300000, tunggakan: 27850000, pct: 72 },
      { jenis: 'Listrik', fullLabel: 'Pemakaian Listrik', terbit: 145800000, terbayar: 107200000, tunggakan: 38600000, pct: 74 },
    ],
    debtors: dummyDebtors,
  },
  'Oktober 2026': {
    paidUnits: 138,
    unpaidUnits: 12,
    rows: [
      { jenis: 'IPL', fullLabel: 'Iuran Pemeliharaan Lingkungan (IPL)', terbit: 168400000, terbayar: 154928000, tunggakan: 13472000, pct: 92 },
      { jenis: 'Air', fullLabel: 'Pemakaian Air Bersih', terbit: 94300000, terbayar: 86756000, tunggakan: 7544000, pct: 92 },
      { jenis: 'Listrik', fullLabel: 'Pemakaian Listrik', terbit: 139500000, terbayar: 126945000, tunggakan: 12555000, pct: 91 },
    ],
    debtors: [
      { unit: 'C-08/02', owner: 'Dimas Pratama', duration: '2 bulan', amount: 5800000 },
      { unit: 'D-02/06', owner: 'Agus Santoso', duration: '1 bulan', amount: 1950000 },
    ],
  },
  'September 2026': {
    paidUnits: 146,
    unpaidUnits: 4,
    rows: [
      { jenis: 'IPL', fullLabel: 'Iuran Pemeliharaan Lingkungan (IPL)', terbit: 168400000, terbayar: 163348000, tunggakan: 5052000, pct: 97 },
      { jenis: 'Air', fullLabel: 'Pemakaian Air Bersih', terbit: 91800000, terbayar: 89046000, tunggakan: 2754000, pct: 97 },
      { jenis: 'Listrik', fullLabel: 'Pemakaian Listrik', terbit: 136200000, terbayar: 133476000, tunggakan: 2724000, pct: 98 },
    ],
    debtors: [
      { unit: 'C-08/02', owner: 'Dimas Pratama', duration: '1 bulan', amount: 2900000 },
    ],
  },
  'Januari 2027': {
    paidUnits: 92,
    unpaidUnits: 58,
    rows: [
      { jenis: 'IPL', fullLabel: 'Iuran Pemeliharaan Lingkungan (IPL)', terbit: 171000000, terbayar: 104310000, tunggakan: 66690000, pct: 61 },
      { jenis: 'Air', fullLabel: 'Pemakaian Air Bersih', terbit: 99500000, terbayar: 60695000, tunggakan: 38805000, pct: 61 },
      { jenis: 'Listrik', fullLabel: 'Pemakaian Listrik', terbit: 148000000, terbayar: 91760000, tunggakan: 56240000, pct: 62 },
    ],
    debtors: [
      { unit: 'C-08/02', owner: 'Dimas Pratama', duration: '5 bulan', amount: 14500000 },
      { unit: 'D-02/06', owner: 'Agus Santoso', duration: '4 bulan', amount: 7800000 },
      { unit: 'B-14/01', owner: 'Lestari Putri', duration: '3 bulan', amount: 5775000 },
    ],
  },
}

export default function LaporanAdminPage() {
  const [periode, setPeriode] = useState('November 2026')
  const [jenisFilter, setJenisFilter] = useState('Semua')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isExportingExcel, setIsExportingExcel] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [sentReminders, setSentReminders] = useState<Record<string, string>>({})
  const [reminderTarget, setReminderTarget] = useState<{
    unit: string
    owner: string
    duration: string
    amount: number
  } | null>(null)
  const [reminderMessage, setReminderMessage] = useState('')
  const [customDebtors, setCustomDebtors] = useState<Record<string, DebtorItem[]>>({})
  const [deletedDebtors, setDeletedDebtors] = useState<Record<string, string[]>>({})
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false)
  const [newRemUnitId, setNewRemUnitId] = useState(dummyUnits[0].id)
  const [newRemDuration, setNewRemDuration] = useState('1 bulan')
  const [newRemAmount, setNewRemAmount] = useState<number>(2850000)
  const [verifiedTxs, setVerifiedTxs] = useState(dummyVerificationList)
  const [unitsList, setUnitsList] = useState(dummyUnits)

  useEffect(() => {
    const syncReportSources = () => {
      try {
        const saved = localStorage.getItem('spendly_sent_reminders')
        if (saved) setSentReminders(JSON.parse(saved))
        const savedCustom = localStorage.getItem('spendly_custom_debtors')
        if (savedCustom) setCustomDebtors(JSON.parse(savedCustom))
        const savedDeleted = localStorage.getItem('spendly_deleted_debtors')
        if (savedDeleted) setDeletedDebtors(JSON.parse(savedDeleted))
        const savedVerif = localStorage.getItem('spendly_verification_list')
        if (savedVerif) setVerifiedTxs(JSON.parse(savedVerif))
        const savedUnits = localStorage.getItem('spendly_units')
        if (savedUnits) setUnitsList(JSON.parse(savedUnits))
      } catch {}
    }
    syncReportSources()
    window.addEventListener('storage', syncReportSources)
    window.addEventListener('focus', syncReportSources)
    return () => {
      window.removeEventListener('storage', syncReportSources)
      window.removeEventListener('focus', syncReportSources)
    }
  }, [])

  const periodData = PERIOD_REPORT_DATA[periode] || PERIOD_REPORT_DATA['November 2026']

  const splitTxByJenis = (tx: any): Record<'IPL' | 'Air' | 'Listrik', number> => {
    const unitInfo = unitsList.find((u) => u.unit === tx.unit)
    const area = unitInfo?.area || 54
    const airUsage = unitInfo ? Math.max(10, unitInfo.airMeterAkhir - unitInfo.airMeterAwal) : 16
    const listrikUsage = unitInfo ? Math.max(250, unitInfo.listrikMeterAkhir - unitInfo.listrikMeterAwal) : 380
    return {
      IPL: area * 25000,
      Air: airUsage * 27083,
      Listrik: listrikUsage * 2451,
    }
  }

  // 1. Pemasukan terverifikasi khusus untuk periode yang dipilih
  const periodVerifiedTxs = verifiedTxs.filter(
    (tx: any) =>
      tx.status === 'terverifikasi' &&
      ((!tx.period && periode === 'November 2026') || tx.period === periode)
  )

  const paidByJenis: Record<'IPL' | 'Air' | 'Listrik', number> = { IPL: 0, Air: 0, Listrik: 0 }
  periodVerifiedTxs.forEach((tx: any) => {
    const parts = splitTxByJenis(tx)
    paidByJenis.IPL += parts.IPL
    paidByJenis.Air += parts.Air
    paidByJenis.Listrik += parts.Listrik
  })

  // 2. Total tunggakan dari seluruh bulan (status menunggu di Verifikasi)
  const allUnpaidTxs = verifiedTxs.filter((tx: any) => tx.status === 'menunggu')
  const unpaidByJenis: Record<'IPL' | 'Air' | 'Listrik', number> = { IPL: 0, Air: 0, Listrik: 0 }
  allUnpaidTxs.forEach((tx: any) => {
    const parts = splitTxByJenis(tx)
    unpaidByJenis.IPL += parts.IPL
    unpaidByJenis.Air += parts.Air
    unpaidByJenis.Listrik += parts.Listrik
  })

  const adjustedRows = periodData.rows.map((r) => {
    const terbayar = paidByJenis[r.jenis] || 0
    const tunggakan = unpaidByJenis[r.jenis] || 0
    const terbit = terbayar + tunggakan
    const pct = terbit > 0 ? Math.min(100, Math.round((terbayar / terbit) * 100)) : 0
    return { ...r, terbit, terbayar, tunggakan, pct }
  })

  const visibleRows =
    jenisFilter === 'Semua'
      ? adjustedRows
      : adjustedRows.filter((r) => r.jenis === jenisFilter)

  const totalTerbit = visibleRows.reduce((s, r) => s + r.terbit, 0)
  const totalTerbayar = visibleRows.reduce((s, r) => s + r.terbayar, 0)
  const totalTunggakan = visibleRows.reduce((s, r) => s + r.tunggakan, 0)
  const totalPct = totalTerbit > 0 ? Math.min(100, Math.round((totalTerbayar / totalTerbit) * 100)) : 0
  const activeDebtors = [...(customDebtors[periode] || []), ...periodData.debtors].filter(
    (d) => !(deletedDebtors[periode] || []).includes(d.unit)
  )

  const handleDeleteDebtor = (unit: string, owner: string) => {
    const nextCustomForPeriod = (customDebtors[periode] || []).filter((d) => d.unit !== unit)
    const nextCustom = { ...customDebtors, [periode]: nextCustomForPeriod }
    setCustomDebtors(nextCustom)
    localStorage.setItem('spendly_custom_debtors', JSON.stringify(nextCustom))

    const nextDeletedForPeriod = Array.from(new Set([...(deletedDebtors[periode] || []), unit]))
    const nextDeleted = { ...deletedDebtors, [periode]: nextDeletedForPeriod }
    setDeletedDebtors(nextDeleted)
    localStorage.setItem('spendly_deleted_debtors', JSON.stringify(nextDeleted))

    setToastMessage(`Pengingat tunggakan Unit ${unit} (${owner}) berhasil dihapus.`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Detail seluruh penghuni yang pembayarannya sudah masuk untuk jenis tagihan & periode yang dipilih
  const paidResidentDetails = (() => {
    if (jenisFilter === 'Semua') return []

    const verifiedMap = new Map<string, { unit: string; owner: string; bank: string; time: string }>()
    verifiedTxs
      .filter(
        (tx: any) =>
          tx.status === 'terverifikasi' &&
          ((!tx.period && periode === 'November 2026') || tx.period === periode)
      )
      .forEach((tx: any) => {
        verifiedMap.set(tx.unit, {
          unit: tx.unit,
          owner: tx.owner,
          bank: tx.bank,
          time: tx.time,
        })
      })

    if (periode === 'November 2026') {
      unitsList
        .filter((u) => u.status === 'lunas')
        .forEach((u) => {
          if (!verifiedMap.has(u.unit)) {
            verifiedMap.set(u.unit, {
              unit: u.unit,
              owner: u.owner,
              bank: 'VA Bank',
              time: `${periode}`,
            })
          }
        })
    }

    return Array.from(verifiedMap.values()).map((entry) => {
      const unitInfo = unitsList.find((u) => u.unit === entry.unit)
      const area = unitInfo?.area || 54
      const airUsage = unitInfo ? Math.max(10, unitInfo.airMeterAkhir - unitInfo.airMeterAwal) : 16
      const listrikUsage = unitInfo ? Math.max(250, unitInfo.listrikMeterAkhir - unitInfo.listrikMeterAwal) : 380

      let amount = 0
      let detail = ''
      if (jenisFilter === 'IPL') {
        amount = area * 25000
        detail = `Luas ${area} m² • Tarif Rp25.000/m²`
      } else if (jenisFilter === 'Air') {
        amount = airUsage * 27083
        detail = `Pemakaian ${airUsage} m³`
      } else {
        amount = listrikUsage * 2451
        detail = `Pemakaian ${listrikUsage} kWh`
      }

      return {
        ...entry,
        jenis: jenisFilter,
        detail,
        amount,
      }
    })
  })()

  const handleAddCustomReminder = (e: React.FormEvent) => {
    e.preventDefault()
    const unitObj = dummyUnits.find((u) => u.id === newRemUnitId) || dummyUnits[0]
    const newItem: DebtorItem = {
      unit: unitObj.unit,
      owner: unitObj.owner,
      duration: newRemDuration.trim() || '1 bulan',
      amount: Number(newRemAmount) || 0,
    }
    const updatedForPeriod = [newItem, ...(customDebtors[periode] || [])]
    const nextCustom = { ...customDebtors, [periode]: updatedForPeriod }
    setCustomDebtors(nextCustom)
    localStorage.setItem('spendly_custom_debtors', JSON.stringify(nextCustom))

    recordReminderSent(
      newItem.unit,
      newItem.owner,
      `Pengingat tagihan periode ${periode} untuk Unit ${newItem.unit} (${newItem.duration}) sebesar ${formatRupiah(newItem.amount)}.`
    )
    setIsAddReminderOpen(false)
    setToastMessage(`Pengingat baru untuk Unit ${newItem.unit} (${newItem.owner}) berhasil ditambahkan & dikirim!`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const openReminderModal = (d: { unit: string; owner: string; duration: string; amount: number }) => {
    setReminderTarget(d)
    setReminderMessage(
      `Yth. Bapak/Ibu ${d.owner} (Unit ${d.unit}),\n\nKami informasikan terdapat tunggakan iuran apartemen Veloura Residence selama ${d.duration} sebesar ${formatRupiah(d.amount)}. Mohon segera melakukan pelunasan melalui Portal Penghuni Spendly (VA Bank) untuk menghindari denda keterlambatan.\n\nTerima kasih,\nPengelola Veloura Residence`
    )
  }

  const recordReminderSent = (unit: string, owner: string, customMsg?: string) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const nextSent = { ...sentReminders, [unit]: timeStr }
    setSentReminders(nextSent)
    localStorage.setItem('spendly_sent_reminders', JSON.stringify(nextSent))

    // Simpan juga ke log pengingat portal penghuni
    try {
      const existingRaw = localStorage.getItem('spendly_resident_reminders')
      const existing = existingRaw ? JSON.parse(existingRaw) : []
      const newEntry = {
        id: `rem-${Date.now()}`,
        unit,
        owner,
        message: customMsg || `Pengingat tunggakan untuk Unit ${unit}`,
        sentAt: new Date().toISOString(),
      }
      localStorage.setItem('spendly_resident_reminders', JSON.stringify([newEntry, ...existing]))
      window.dispatchEvent(new Event('storage'))
    } catch {}
  }

  const handleConfirmSendReminder = (viaWhatsApp = false) => {
    if (!reminderTarget) return
    recordReminderSent(reminderTarget.unit, reminderTarget.owner, reminderMessage)

    if (viaWhatsApp) {
      const waUrl = `https://wa.me/?text=${encodeURIComponent(reminderMessage)}`
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    }

    setToastMessage(
      `Pengingat tagihan berhasil dikirimkan ke Unit ${reminderTarget.unit} (${reminderTarget.owner})${
        viaWhatsApp ? ' melalui WhatsApp & Portal' : ' melalui Notifikasi Portal'
      }.`
    )
    setReminderTarget(null)
    setTimeout(() => setToastMessage(null), 3500)
  }

  const handleSendAllReminders = () => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const nextSent = { ...sentReminders }
    activeDebtors.forEach((d) => {
      nextSent[d.unit] = timeStr
    })
    setSentReminders(nextSent)
    localStorage.setItem('spendly_sent_reminders', JSON.stringify(nextSent))
    window.dispatchEvent(new Event('storage'))
    setToastMessage(`Pengingat tunggakan serentak periode ${periode} berhasil dikirimkan ke ${activeDebtors.length} unit penunggak!`)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // FUNGSI EKSPOR EXCEL (.xlsx) RESMI
  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true)
      const XLSX = await import('xlsx')

      // Sheet 1: Ringkasan Tagihan & Pemasukan
      const summaryData = [
        ['LAPORAN KEUANGAN & REKAP TAGIHAN APARTEMEN VELOURA RESIDENCE'],
        [`Periode: ${periode} (${jenisFilter === 'Semua' ? 'Semua Jenis' : jenisFilter})`, `Tanggal Ekspor: ${new Date().toLocaleDateString('id-ID')}`],
        ['Pengelola: PT Griya Mandiri - Spendly Property Management System'],
        [],
        ['1. RINGKASAN EKSEKUTIF'],
        ['Indikator', 'Nominal (Rp)', 'Keterangan'],
        ['Total Tagihan Diterbitkan', totalTerbit, 'Total 150 Unit Hunian'],
        ['Total Pemasukan Masuk (Lunas)', totalTerbayar, `${periodData.paidUnits} Unit Telah Melunasi (${totalPct}%)`],
        ['Total Tunggakan Berjalan', totalTunggakan, `${periodData.unpaidUnits} Unit Belum Melunasi`],
        [],
        ['2. REKAP PER JENIS TAGIHAN'],
        ['Jenis Tagihan', 'Tagihan Terbit (Rp)', 'Terbayar (Rp)', 'Tunggakan (Rp)', 'Rasio Pembayaran'],
        ...visibleRows.map((r) => [r.fullLabel, r.terbit, r.terbayar, r.tunggakan, `${r.pct}%`]),
        ['TOTAL KESELURUHAN', totalTerbit, totalTerbayar, totalTunggakan, `${totalPct}%`],
      ]
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData)

      // Set column widths
      wsSummary['!cols'] = [
        { wch: 38 },
        { wch: 22 },
        { wch: 22 },
        { wch: 20 },
        { wch: 20 },
      ]

      // Sheet 2: Daftar Tunggakan Terbesar
      const debtorsData = [
        ['DAFTAR UNIT MENUNGGAK KRITIS - VELOURA RESIDENCE'],
        [`Periode Laporan: ${periode}`],
        [],
        ['No', 'Unit', 'Nama Pemilik', 'Lama Menunggak', 'Nominal Tunggakan (Rp)', 'Status Penagihan'],
        ...activeDebtors.map((d, idx) => [
          idx + 1,
          d.unit,
          d.owner,
          d.duration,
          d.amount,
          idx === 0 ? 'Surat Peringatan 2 (SP-2)' : 'Surat Peringatan 1 (SP-1)',
        ]),
      ]
      const wsDebtors = XLSX.utils.aoa_to_sheet(debtorsData)
      wsDebtors['!cols'] = [
        { wch: 6 },
        { wch: 14 },
        { wch: 24 },
        { wch: 18 },
        { wch: 24 },
        { wch: 28 },
      ]

      // Sheet 3: Data Detail Seluruh Unit
      const unitsData = [
        ['DATA TAGIHAN & PEMBAYARAN UNIT SAMPLE'],
        ['No', 'Unit', 'Tower', 'Pemilik / Penghuni', 'Tipe Unit', 'Status', 'IPL (Rp)', 'Meter Air Akhir', 'Meter Listrik Akhir'],
        ...dummyUnits.map((u, idx) => [
          idx + 1,
          u.unit,
          u.tower,
          u.owner,
          u.type,
          u.status === 'lunas' ? 'Lunas' : u.status === 'belum_bayar' ? 'Belum Bayar' : u.status === 'menunggu' ? 'Menunggu Konfirmasi' : 'Menunggak',
          u.iplAmount,
          u.airMeterAkhir,
          u.listrikMeterAkhir,
        ]),
      ]
      const wsUnits = XLSX.utils.aoa_to_sheet(unitsData)
      wsUnits['!cols'] = [
        { wch: 6 },
        { wch: 12 },
        { wch: 12 },
        { wch: 24 },
        { wch: 20 },
        { wch: 20 },
        { wch: 16 },
        { wch: 18 },
        { wch: 18 },
      ]

      // Create Workbook & Append Sheets
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan & Jenis Tagihan')
      XLSX.utils.book_append_sheet(wb, wsDebtors, 'Daftar Penunggak')
      XLSX.utils.book_append_sheet(wb, wsUnits, 'Rincian Unit')

      const filename = `Laporan_Keuangan_Veloura_${periode.replace(/\s+/g, '_')}.xlsx`
      XLSX.writeFile(wb, filename)

      setToastMessage(`Laporan Excel berhasil diunduh: ${filename}`)
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err) {
      console.error(err)
      setToastMessage('Gagal mengekspor laporan Excel.')
      setTimeout(() => setToastMessage(null), 3000)
    } finally {
      setIsExportingExcel(false)
    }
  }

  // FUNGSI EKSPOR PDF RESMI (DOKUMEN RESMI VELOURA RESIDENCE)
  const handleExportPDF = async () => {
    try {
      setIsExportingPdf(true)
      const { default: jsPDF } = await import('jspdf')
      const { default: autoTable } = await import('jspdf-autotable')

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

      // Header Banner (Warna Gelap & Emas Veloura)
      doc.setFillColor(32, 25, 16) // #201910
      doc.rect(0, 0, 210, 28, 'F')

      doc.setFillColor(196, 162, 101) // Gold accent line #C4A265
      doc.rect(0, 28, 210, 1.5, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(15)
      doc.text('VELOURA RESIDENCE APARTMENT', 14, 12)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(212, 184, 122)
      doc.text('Laporan Rekap Penerimaan Iuran, Tagihan Utilitas & Monitoring Tunggakan', 14, 18)

      doc.setFontSize(8)
      doc.setTextColor(200, 200, 200)
      doc.text(`Periode: ${periode} | Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 24)

      // Ringkasan Eksekutif
      doc.setTextColor(30, 30, 30)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text('1. Ringkasan Eksekutif', 14, 38)

      // 3 Stat Boxes
      // Box 1: Pemasukan
      doc.setFillColor(240, 253, 244) // emerald-50
      doc.roundedRect(14, 42, 57, 18, 2, 2, 'F')
      doc.setDrawColor(187, 247, 208)
      doc.roundedRect(14, 42, 57, 18, 2, 2, 'D')
      doc.setFontSize(7)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(22, 101, 52)
      doc.text('TOTAL PEMASUKAN', 18, 47)
      doc.setFontSize(11)
      doc.text(formatRupiah(totalTerbayar), 18, 54)
      doc.setFontSize(6.5)
      doc.setFont('helvetica', 'normal')
      doc.text(`${periodData.paidUnits} unit lunas (${totalPct}%)`, 18, 58)

      // Box 2: Tunggakan
      doc.setFillColor(254, 242, 242) // red-50
      doc.roundedRect(76, 42, 57, 18, 2, 2, 'F')
      doc.setDrawColor(254, 202, 202)
      doc.roundedRect(76, 42, 57, 18, 2, 2, 'D')
      doc.setFontSize(7)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(153, 27, 27)
      doc.text('TOTAL TUNGGAKAN', 80, 47)
      doc.setFontSize(11)
      doc.text(formatRupiah(totalTunggakan), 80, 54)
      doc.setFontSize(6.5)
      doc.setFont('helvetica', 'normal')
      doc.text(`${periodData.unpaidUnits} unit belum bayar`, 80, 58)

      // Box 3: Total Terbit
      doc.setFillColor(255, 251, 235) // amber-50
      doc.roundedRect(138, 42, 58, 18, 2, 2, 'F')
      doc.setDrawColor(253, 230, 138)
      doc.roundedRect(138, 42, 58, 18, 2, 2, 'D')
      doc.setFontSize(7)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(146, 64, 14)
      doc.text('TOTAL TAGIHAN TERBIT', 142, 47)
      doc.setFontSize(11)
      doc.text(formatRupiah(totalTerbit), 142, 54)
      doc.setFontSize(6.5)
      doc.setFont('helvetica', 'normal')
      doc.text('Total 150 unit hunian', 142, 58)

      // Table 1: Rekap per Jenis Tagihan
      doc.setTextColor(30, 30, 30)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text('2. Rekap Per Jenis Tagihan', 14, 69)

      autoTable(doc, {
        startY: 72,
        head: [['Jenis Tagihan', 'Tagihan Terbit', 'Sudah Terbayar', 'Sisa Tunggakan', 'Rasio Pembayaran']],
        body: [
          ...visibleRows.map((r) => [
            r.fullLabel,
            formatRupiah(r.terbit),
            formatRupiah(r.terbayar),
            formatRupiah(r.tunggakan),
            `${r.pct}%`,
          ]),
          ['TOTAL KESELURUHAN', formatRupiah(totalTerbit), formatRupiah(totalTerbayar), formatRupiah(totalTunggakan), `${totalPct}%`],
        ],
        theme: 'striped',
        headStyles: {
          fillColor: [139, 105, 20], // #8B6914
          textColor: [255, 255, 255],
          fontSize: 8,
          fontStyle: 'bold',
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [40, 40, 40],
        },
        alternateRowStyles: {
          fillColor: [250, 247, 240], // cream-50
        },
        margin: { left: 14, right: 14 },
      })

      // Table 2: Unit Penunggak Kritis
      const finalY1 = (doc as any).lastAutoTable.finalY || 110
      doc.setTextColor(30, 30, 30)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text('3. Daftar Unit dengan Tunggakan Kritis', 14, finalY1 + 9)

      autoTable(doc, {
        startY: finalY1 + 12,
        head: [['No', 'Unit', 'Nama Pemilik', 'Lama Menunggak', 'Nominal Tunggakan', 'Status Surat']],
        body: activeDebtors.map((d, idx) => [
          String(idx + 1),
          d.unit,
          d.owner,
          d.duration,
          formatRupiah(d.amount),
          idx === 0 ? 'Surat Peringatan 2 (SP-2)' : 'Surat Peringatan 1 (SP-1)',
        ]),
        theme: 'striped',
        headStyles: {
          fillColor: [185, 28, 28], // red-700
          textColor: [255, 255, 255],
          fontSize: 8,
          fontStyle: 'bold',
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [40, 40, 40],
        },
        alternateRowStyles: {
          fillColor: [254, 242, 242],
        },
        margin: { left: 14, right: 14 },
      })

      // Signatures
      const finalY2 = (doc as any).lastAutoTable.finalY || 160
      const signY = finalY2 + 16

      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(70, 70, 70)
      doc.text('Mengetahui,', 24, signY)
      doc.text('Building Management', 24, signY + 4)
      doc.text('Disiapkan oleh,', 140, signY)
      doc.text('Finance & Accounting', 140, signY + 4)

      doc.setFont('helvetica', 'bold')
      doc.text('( Ir. Bambang Suryo )', 24, signY + 24)
      doc.text('Building Manager', 24, signY + 28)

      doc.text('( Cynthia Permata, S.E. )', 140, signY + 24)
      doc.text('Chief Finance Officer', 140, signY + 28)

      // Footer
      doc.setFontSize(7)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(150, 150, 150)
      doc.text('Dokumen Resmi Veloura Residence Apartment - Dicetak melalui Spendly Apartment Management System', 14, 288)

      // Save PDF File
      const filename = `Laporan_Keuangan_Veloura_${periode.replace(/\s+/g, '_')}.pdf`
      doc.save(filename)

      setToastMessage(`Laporan PDF resmi berhasil diunduh: ${filename}`)
      setTimeout(() => setToastMessage(null), 4000)
    } catch (err) {
      console.error(err)
      setToastMessage('Gagal membuat dokumen PDF.')
      setTimeout(() => setToastMessage(null), 3000)
    } finally {
      setIsExportingPdf(false)
    }
  }

  return (
    <div className="space-y-7 max-w-7xl pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Laporan</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Rekap pemasukan dan tunggakan per periode Veloura Residence.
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

      {/* Top Filter and Export Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-cream-300 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold">Periode:</span>
            <select
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="bg-cream-100 border border-cream-300 rounded-xl px-3 py-1.5 font-bold text-gray-800 focus:outline-none"
            >
              <option value="Januari 2027">Januari 2027</option>
              <option value="Desember 2026">Desember 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="Oktober 2026">Oktober 2026</option>
              <option value="September 2026">September 2026</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold">Jenis:</span>
            <select
              value={jenisFilter}
              onChange={(e) => setJenisFilter(e.target.value)}
              className="bg-cream-100 border border-cream-300 rounded-xl px-3 py-1.5 font-bold text-gray-800 focus:outline-none"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="IPL">IPL Saja</option>
              <option value="Air">Air Saja</option>
              <option value="Listrik">Listrik Saja</option>
            </select>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            disabled={isExportingExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-cream-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-cream-50 transition-colors shadow-sm active:scale-95 disabled:opacity-50"
            title="Unduh seluruh rekap data dalam file Excel (.xlsx) dengan 3 sheet lengkap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            {isExportingExcel ? 'Memproses...' : 'Ekspor Excel'}
          </button>
          <button
            onClick={handleExportPDF}
            disabled={isExportingPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#8B6914] text-white text-xs font-semibold rounded-xl hover:bg-[#A88642] transition-colors shadow-sm active:scale-95 disabled:opacity-50"
            title="Cetak dan unduh dokumen laporan resmi apartemen format PDF"
          >
            <FileText className="w-3.5 h-3.5" />
            {isExportingPdf ? 'Membuat PDF...' : 'Ekspor PDF'}
          </button>
        </div>
      </div>

      {/* 3 Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">
            Total pemasukan ({periode}{jenisFilter !== 'Semua' ? ` • ${jenisFilter}` : ''})
          </span>
          <p className="text-2xl font-bold text-emerald-700">{formatRupiah(totalTerbayar)}</p>
          <p className="text-xs text-gray-400 mt-2">{periodData.paidUnits} dari 150 unit sudah membayar</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 block mb-1">
            Total tunggakan ({periode}{jenisFilter !== 'Semua' ? ` • ${jenisFilter}` : ''})
          </span>
          <p className="text-2xl font-bold text-red-600">{formatRupiah(totalTunggakan)}</p>
          <p className="text-xs text-gray-400 mt-2">{periodData.unpaidUnits} unit belum membayar</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-500 block mb-1">
              Tingkat pembayaran ({periode})
            </span>
            <p className="text-2xl font-bold text-gray-900">{totalPct}%</p>
          </div>
          <div className="w-full h-2 bg-cream-100 rounded-full overflow-hidden mt-3">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${totalPct}%` }} />
          </div>
        </div>
      </div>

      {/* Table: Rekap per jenis tagihan */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">
            Rekap per jenis tagihan — {periode}
          </h3>
          {jenisFilter !== 'Semua' && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-[#8B6914]">
              Filter: {jenisFilter} Saja
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3">Jenis</th>
                <th className="pb-3">Terbit</th>
                <th className="pb-3">Terbayar</th>
                <th className="pb-3">Tunggakan</th>
                <th className="pb-3 text-right">Pembayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {visibleRows.map((row) => (
                <tr key={row.jenis} className="hover:bg-cream-50/50">
                  <td className="py-3 font-bold text-gray-900">{row.jenis}</td>
                  <td className="py-3 text-gray-700">{formatRupiah(row.terbit)}</td>
                  <td className="py-3 text-emerald-700 font-medium">{formatRupiah(row.terbayar)}</td>
                  <td className="py-3 text-red-600">{formatRupiah(row.tunggakan)}</td>
                  <td className="py-3 text-right font-bold text-gray-900">{row.pct}%</td>
                </tr>
              ))}
              <tr className="bg-cream-50/80 font-bold border-t-2 border-cream-200">
                <td className="py-3.5 text-gray-900">Total</td>
                <td className="py-3.5 text-gray-900">{formatRupiah(totalTerbit)}</td>
                <td className="py-3.5 text-emerald-800">{formatRupiah(totalTerbayar)}</td>
                <td className="py-3.5 text-red-700">{formatRupiah(totalTunggakan)}</td>
                <td className="py-3.5 text-right text-gray-900">{totalPct}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Penghuni yang Sudah Membayar (muncul saat Jenis spesifik dipilih) */}
      {jenisFilter !== 'Semua' && (
        <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Detail Pembayaran Masuk Penghuni — {jenisFilter} ({periode})
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Menampilkan {paidResidentDetails.length} unit penghuni yang pembayarannya sudah masuk &amp; terverifikasi untuk kategori {jenisFilter}.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 self-start sm:self-auto">
              {paidResidentDetails.length} Pembayaran Masuk
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                  <th className="pb-3 px-3">Unit</th>
                  <th className="pb-3 px-3">Penghuni</th>
                  <th className="pb-3 px-3">Rincian {jenisFilter}</th>
                  <th className="pb-3 px-3">Metode / Waktu</th>
                  <th className="pb-3 px-3">Nominal Masuk</th>
                  <th className="pb-3 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {paidResidentDetails.map((item) => (
                  <tr key={item.unit} className="hover:bg-cream-50/50">
                    <td className="py-3 px-3 font-bold text-gray-900">{item.unit}</td>
                    <td className="py-3 px-3 font-medium text-gray-800">{item.owner}</td>
                    <td className="py-3 px-3 text-gray-600">{item.detail}</td>
                    <td className="py-3 px-3 text-gray-500">
                      <span className="font-semibold text-gray-700">{item.bank}</span> • {item.time}
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                        Lunas ✓
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table: Unit dengan tunggakan terbesar */}
      <div className="bg-white p-6 rounded-3xl border border-cream-300 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-gray-900">
            Unit dengan tunggakan terbesar ({periode})
          </h3>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setIsAddReminderOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-cream-300 hover:bg-cream-100 text-gray-800 rounded-xl text-[11px] font-semibold shadow-sm transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 text-[#8B6914]" />
              <span>Tambah Pengingat</span>
            </button>
            <button
              onClick={handleSendAllReminders}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl text-[11px] font-semibold shadow-sm transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Pengingat Semua ({activeDebtors.length} Unit)</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-cream-200 text-gray-400 font-semibold">
                <th className="pb-3 px-4">Unit</th>
                <th className="pb-3 px-4">Pemilik</th>
                <th className="pb-3 px-4">Lama Tunggakan</th>
                <th className="pb-3 px-4">Jumlah</th>
                <th className="pb-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {activeDebtors.map((d, idx) => {
                const sentAt = sentReminders[d.unit]
                return (
                  <tr key={idx} className="hover:bg-cream-50/50">
                    <td className="py-3 px-4 font-bold text-gray-900">{d.unit}</td>
                    <td className="py-3 px-4 font-medium text-gray-700">{d.owner}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800">
                        {d.duration}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-red-600">{formatRupiah(d.amount)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        {sentAt && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Terkirim {sentAt}</span>
                          </span>
                        )}
                        <button
                          onClick={() => openReminderModal(d)}
                          className={`px-3 py-1.5 rounded-lg font-semibold text-[11px] transition-all shadow-sm inline-flex items-center gap-1.5 active:scale-95 ${
                            sentAt
                              ? 'bg-cream-100 border border-cream-300 text-gray-700 hover:bg-cream-200'
                              : 'bg-white border border-cream-300 text-gray-800 hover:bg-[#8B6914] hover:text-white hover:border-[#8B6914]'
                          }`}
                        >
                          <Send className="w-3 h-3" />
                          <span>{sentAt ? 'Kirim ulang' : 'Kirim pengingat'}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteDebtor(d.unit, d.owner)}
                          className="px-2.5 py-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-semibold text-[11px] transition-colors inline-flex items-center gap-1 active:scale-95"
                          title="Hapus pengingat unit ini"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Kirim Pengingat Tunggakan */}
      {reminderTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-cream-200 flex items-center justify-between bg-cream-50/70">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Kirim Pengingat Tunggakan — Unit {reminderTarget.unit}
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Pemilik: {reminderTarget.owner} • Tunggakan {reminderTarget.duration} ({formatRupiah(reminderTarget.amount)})
                </p>
              </div>
              <button
                onClick={() => setReminderTarget(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-cream-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1.5">
                  Isi Pesan Pengingat (dapat disesuaikan)
                </label>
                <textarea
                  rows={6}
                  value={reminderMessage}
                  onChange={(e) => setReminderMessage(e.target.value)}
                  className="w-full p-3 bg-cream-50/50 border border-cream-300 rounded-2xl text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#8B6914] leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleConfirmSendReminder(false)}
                  className="flex-1 py-2.5 px-4 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Notifikasi Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmSendReminder(true)}
                  className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Kirim via WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Pengingat Unit */}
      {isAddReminderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-cream-200 flex items-center justify-between bg-cream-50/70">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Tambah Pengingat Tunggakan ({periode})
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Tambahkan unit ke daftar penagihan &amp; kirim pengingat langsung ke penghuni.
                </p>
              </div>
              <button
                onClick={() => setIsAddReminderOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-cream-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCustomReminder} className="p-5 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1.5">Pilih Unit &amp; Pemilik</label>
                <select
                  value={newRemUnitId}
                  onChange={(e) => setNewRemUnitId(e.target.value)}
                  className="w-full p-3 bg-cream-50/60 border border-cream-300 rounded-xl font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
                >
                  {dummyUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.unit} — {u.owner}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-700 block mb-1.5">Lama Tunggakan</label>
                  <input
                    type="text"
                    value={newRemDuration}
                    onChange={(e) => setNewRemDuration(e.target.value)}
                    placeholder="Contoh: 1 bulan"
                    required
                    className="w-full p-3 bg-white border border-cream-300 rounded-xl text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-700 block mb-1.5">Nominal (Rp)</label>
                  <input
                    type="number"
                    value={newRemAmount}
                    onChange={(e) => setNewRemAmount(Number(e.target.value))}
                    min={0}
                    required
                    className="w-full p-3 bg-white border border-cream-300 rounded-xl text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#8B6914]"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddReminderOpen(false)}
                  className="flex-1 py-2.5 px-4 bg-white border border-cream-300 text-gray-700 rounded-xl font-semibold hover:bg-cream-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-[#8B6914] hover:bg-[#A88642] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah &amp; Kirim</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
