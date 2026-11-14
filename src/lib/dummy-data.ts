// Dummy data for development/demo mode
// When Supabase is not configured, the app uses this data

export const dummyResident = {
  id: 'demo-resident-001',
  name: 'Okta',
  email: 'okta@email.com',
  phone: '081234567890',
  unit_number: 'A-12/05',
  tower: 'Tower A',
  unit_type: '2 Kamar (54 m²)',
  owner_name: 'Kytto',
  management_company: 'PT Griya Mandiri',
  apartment_name: 'Veloura Residence',
}

export const dummyBills = [
  {
    id: 'bill-001',
    bill_type: 'ipl' as const,
    amount: 1350000,
    period_month: 11,
    period_year: 2026,
    usage_amount: null,
    usage_unit: null,
    due_date: '2026-11-20',
    status: 'unpaid' as const,
    label: 'Tagihan IPL',
    description: 'Periode November 2026',
  },
  {
    id: 'bill-002',
    bill_type: 'air' as const,
    amount: 487500,
    period_month: 11,
    period_year: 2026,
    usage_amount: 18,
    usage_unit: 'm³',
    due_date: '2026-11-20',
    status: 'unpaid' as const,
    label: 'Tagihan Air',
    description: 'Pemakaian 18 m³',
  },
  {
    id: 'bill-003',
    bill_type: 'listrik' as const,
    amount: 1010000,
    period_month: 11,
    period_year: 2026,
    usage_amount: 412,
    usage_unit: 'kWh',
    due_date: '2026-11-20',
    status: 'unpaid' as const,
    label: 'Tagihan Listrik',
    description: 'Pemakaian 412 kWh',
  },
]

export const dummyPaymentHistory = [
  { id: 'pay-001', period_label: 'Oktober 2026', amount: 2791000, status: 'success', paid_at: '2026-10-18' },
  { id: 'pay-002', period_label: 'September 2026', amount: 2715500, status: 'success', paid_at: '2026-09-17' },
  { id: 'pay-003', period_label: 'Agustus 2026', amount: 2690300, status: 'success', paid_at: '2026-08-19' },
  { id: 'pay-004', period_label: 'Juli 2026', amount: 2845000, status: 'success', paid_at: '2026-07-15' },
  { id: 'pay-005', period_label: 'Juni 2026', amount: 2620000, status: 'success', paid_at: '2026-06-18' },
  { id: 'pay-006', period_label: 'Mei 2026', amount: 2780000, status: 'success', paid_at: '2026-05-16' },
]

export const dummyAnnouncements = [
  { id: 'ann-001', title: 'Pemeliharaan lift Tower A', description: 'Lift 2 dan 3 tidak beroperasi pukul 09.00–14.00.', category: 'maintenance', published_at: '2026-11-05' },
  { id: 'ann-002', title: 'Pembersihan tangki air', description: 'Aliran air terhenti sementara pukul 10.00–12.00.', category: 'maintenance', published_at: '2026-11-08' },
  { id: 'ann-003', title: 'Batas pembayaran IPL', description: 'Bayar sebelum tanggal 20 untuk menghindari denda.', category: 'info', published_at: '2026-11-01' },
  { id: 'ann-004', title: 'Pemadaman listrik terjadwal', description: 'Akan dilakukan pemadaman listrik untuk maintenance pada lantai 10-15 Tower B.', category: 'urgent', published_at: '2026-11-10' },
  { id: 'ann-005', title: 'Acara BBQ penghuni', description: 'Acara BBQ bersama di rooftop pada hari Sabtu, 15 November 2026.', category: 'event', published_at: '2026-11-12' },
]

export const dummyPackages = [
  { id: 'pkg-001', package_type: 'paket' as const, sender_name: 'Tokopedia - Elektronik Store', tracking_number: 'JNE1234567890', status: 'arrived' as const, arrived_at: '2026-11-13T10:30:00', notes: 'Paket besar, titip di lobby' },
  { id: 'pkg-002', package_type: 'gofood' as const, sender_name: 'McDonald\'s Sudirman', tracking_number: null, status: 'arrived' as const, arrived_at: '2026-11-13T12:15:00', notes: 'Driver menunggu di lobby' },
  { id: 'pkg-003', package_type: 'shopeefood' as const, sender_name: 'Kopi Kenangan', tracking_number: null, status: 'arrived' as const, arrived_at: '2026-11-13T14:00:00', notes: null },
  { id: 'pkg-004', package_type: 'paket' as const, sender_name: 'Shopee - Fashion Hub', tracking_number: 'SiCepat0098765', status: 'picked_up' as const, arrived_at: '2026-11-12T09:00:00', notes: null },
]

export const dummyUsageChart = [
  { month: 'Jun', listrik: 380, air: 15, ipl: 1350000, total: 2620000 },
  { month: 'Jul', listrik: 420, air: 17, ipl: 1350000, total: 2845000 },
  { month: 'Agu', listrik: 390, air: 16, ipl: 1350000, total: 2690300 },
  { month: 'Sep', listrik: 405, air: 16, ipl: 1350000, total: 2715500 },
  { month: 'Okt', listrik: 415, air: 17, ipl: 1350000, total: 2791000 },
  { month: 'Nov', listrik: 412, air: 18, ipl: 1350000, total: 2847500 },
]
