import {
  dummyUnits,
  dummyComplaints,
  dummyVerificationList,
  dummyAdminAnnouncements,
  dummyAdminPackages,
  AdminUnitItem,
} from './dummy-admin-data'
import { dummyBills, dummyPaymentHistory } from './dummy-data'

export const STORAGE_KEYS = {
  UNITS: 'spendly_units',
  BILLS: 'spendly_resident_bills',
  VERIFICATIONS: 'spendly_verification_list',
  PAYMENT_HISTORY: 'spendly_payment_history',
  PACKAGES: 'spendly_packages',
  COMPLAINTS: 'spendly_complaints',
  ANNOUNCEMENTS: 'spendly_announcements',
  UNPAID_COUNT: 'spendly_unpaid_count',
  PAYMENT_COUNT: 'spendly_payment_count',
  DRAFT_COUNT: 'spendly_draft_count',
  COMPLAINT_COUNT: 'spendly_complaint_count',
} as const

export const RESIDENT_DEMO_UNIT = 'A-12/05'

export function formatNowWIB(): string {
  const now = new Date()
  const time = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `Hari ini, ${time} WIB`
}

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event('storage'))
}

export function getInitialResidentBills() {
  return [
    ...dummyBills.map((b) => ({
      ...b,
      lastMonthUsage: b.bill_type === 'listrik' ? 395 : b.bill_type === 'air' ? 16 : undefined,
      lastMonthAmount: b.bill_type === 'listrik' ? 965000 : b.bill_type === 'air' ? 435000 : 1350000,
    })),
    {
      id: 'bill-004',
      bill_type: 'parkir' as const,
      amount: 150000,
      period_month: 11,
      period_year: 2026,
      usage_amount: 1,
      usage_unit: 'Mobil (B 1234 OKT)',
      due_date: '2026-11-20',
      status: 'unpaid' as const,
      label: 'Tagihan Parkir',
      description: '1 Mobil Berlangganan',
      lastMonthAmount: 150000,
    },
  ]
}

export function getInitialUnits(): AdminUnitItem[] {
  return dummyUnits
}

export function getInitialComplaints() {
  return dummyComplaints
}

export function getInitialVerifications() {
  return dummyVerificationList
}

export function getInitialAnnouncements() {
  return dummyAdminAnnouncements
}

export function getInitialPackages() {
  return dummyAdminPackages
}

export function getInitialPaymentHistory() {
  return dummyPaymentHistory
}

/**
 * Helper untuk memperbarui status unit & jumlah unit belum bayar secara konsisten
 */
export function updateUnitStatusInStorage(
  unitCode: string,
  newStatus: AdminUnitItem['status']
): AdminUnitItem[] {
  const units = readStorage<AdminUnitItem[]>(STORAGE_KEYS.UNITS, getInitialUnits())
  const updated = units.map((u) => (u.unit === unitCode ? { ...u, status: newStatus } : u))
  writeStorage(STORAGE_KEYS.UNITS, updated)

  // Hitung ulang jumlah unit belum bayar jika semua sudah lunas
  const remainingUnpaid = updated.filter(
    (u) => u.status === 'belum_bayar' || u.status === 'menunggak'
  ).length
  // Catatan: pada data dummy ada 42 unit total secara gedung, jika sisa unit dummy lunas -> 0,
  // atau kurangi proporsional agar lampu sign di dashboard tetap akurat.
  const currentCountRaw = localStorage.getItem(STORAGE_KEYS.UNPAID_COUNT)
  if (remainingUnpaid === 0) {
    localStorage.setItem(STORAGE_KEYS.UNPAID_COUNT, '0')
  } else if (currentCountRaw !== null) {
    const prevUnpaidSample = units.filter(
      (u) => u.status === 'belum_bayar' || u.status === 'menunggak'
    ).length
    const diff = remainingUnpaid - prevUnpaidSample
    const nextVal = Math.max(0, Number(currentCountRaw) + diff)
    localStorage.setItem(STORAGE_KEYS.UNPAID_COUNT, String(nextVal))
  }
  window.dispatchEvent(new Event('storage'))
  return updated
}
