// Dummy data khusus untuk Portal Admin Spendly (Veloura Residence)

export interface AdminUnitItem {
  id: string
  unit: string
  tower: string
  owner: string
  type: string
  area: number
  contact: string
  status: 'lunas' | 'belum_bayar' | 'menunggu' | 'menunggak'
  iplAmount: number
  airMeterAwal: number
  airMeterAkhir: number
  listrikMeterAwal: number
  listrikMeterAkhir: number
}

export const dummyUnits: AdminUnitItem[] = [
  {
    id: 'u-1',
    unit: 'A-12/05',
    tower: 'Tower A',
    owner: 'Okta',
    type: '2 Kamar, 54 m²',
    area: 54,
    contact: '0812-3456-7891',
    status: 'belum_bayar',
    iplAmount: 1350000,
    airMeterAwal: 1204,
    airMeterAkhir: 1222,
    listrikMeterAwal: 8140,
    listrikMeterAkhir: 8552,
  },
  {
    id: 'u-2',
    unit: 'A-05/07',
    tower: 'Tower A',
    owner: 'Siti Rahma',
    type: '1 Kamar, 36 m²',
    area: 36,
    contact: '0813-2211-4590',
    status: 'lunas',
    iplAmount: 900000,
    airMeterAwal: 890,
    airMeterAkhir: 902,
    listrikMeterAwal: 4120,
    listrikMeterAkhir: 4380,
  },
  {
    id: 'u-3',
    unit: 'B-03/11',
    tower: 'Tower B',
    owner: 'Rina Wulandari',
    type: '2 Kamar, 54 m²',
    area: 54,
    contact: '0857-9012-3344',
    status: 'menunggu',
    iplAmount: 1350000,
    airMeterAwal: 1100,
    airMeterAkhir: 1117,
    listrikMeterAwal: 7600,
    listrikMeterAkhir: 7990,
  },
  {
    id: 'u-4',
    unit: 'B-10/02',
    tower: 'Tower B',
    owner: 'Hendra Kusuma',
    type: 'Studio, 28 m²',
    area: 28,
    contact: '0821-7766-1209',
    status: 'lunas',
    iplAmount: 700000,
    airMeterAwal: 540,
    airMeterAkhir: 551,
    listrikMeterAwal: 3200,
    listrikMeterAkhir: 3410,
  },
  {
    id: 'u-5',
    unit: 'C-08/02',
    tower: 'Tower C',
    owner: 'Dimas Pratama',
    type: '2 Kamar, 54 m²',
    area: 54,
    contact: '0878-4455-6021',
    status: 'menunggak',
    iplAmount: 1350000,
    airMeterAwal: 980,
    airMeterAkhir: 1002,
    listrikMeterAwal: 6200,
    listrikMeterAkhir: 6640,
  },
  {
    id: 'u-6',
    unit: 'C-15/08',
    tower: 'Tower C',
    owner: 'Maya Anggraeni',
    type: '3 Kamar, 78 m²',
    area: 78,
    contact: '0812-6687-3385',
    status: 'lunas',
    iplAmount: 1950000,
    airMeterAwal: 1450,
    airMeterAkhir: 1475,
    listrikMeterAwal: 9800,
    listrikMeterAkhir: 10320,
  },
  {
    id: 'u-7',
    unit: 'D-02/06',
    tower: 'Tower D',
    owner: 'Agus Santoso',
    type: '1 Kamar, 36 m²',
    area: 36,
    contact: '0896-1554-7788',
    status: 'belum_bayar',
    iplAmount: 900000,
    airMeterAwal: 710,
    airMeterAkhir: 725,
    listrikMeterAwal: 4900,
    listrikMeterAkhir: 5180,
  },
]

export const dummyVerificationList = [
  {
    id: 'v-1',
    time: '10 Nov, 09:14 WIB',
    unit: 'A-12/05',
    owner: 'Okta',
    bank: 'BCA',
    amount: 2847500,
    status: 'menunggu' as const,
  },
  {
    id: 'v-2',
    time: '10 Nov, 08:52 WIB',
    unit: 'B-03/11',
    owner: 'Rina Wulandari',
    bank: 'Mandiri',
    amount: 2847500,
    status: 'menunggu' as const,
  },
  {
    id: 'v-3',
    time: '09 Nov, 17:30 WIB',
    unit: 'C-08/02',
    owner: 'Dimas Pratama',
    bank: 'BNI',
    amount: 2900000,
    status: 'menunggu' as const,
  },
  {
    id: 'v-4',
    time: '09 Nov, 14:05 WIB',
    unit: 'A-05/07',
    owner: 'Siti Rahma',
    bank: 'BCA',
    amount: 1850000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-5',
    time: '08 Nov, 11:20 WIB',
    unit: 'B-10/02',
    owner: 'Hendra Kusuma',
    bank: 'BRI',
    amount: 1412500,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-6',
    time: '08 Nov, 10:45 WIB',
    unit: 'D-02/06',
    owner: 'Agus Santoso',
    bank: 'Mandiri',
    amount: 1980000,
    status: 'gagal' as const,
  },
]

export const dummyAdminAnnouncements = [
  {
    id: 'ann-1',
    title: 'Pemeliharaan lift Tower A',
    category: 'Maintenance',
    status: 'terbit' as const,
    date: 'Terbit 5 Nov 2026',
    content: 'Lift 2 dan 3 Tower A akan dilakukan servis berkala pukul 09.00 - 14.00 WIB.',
  },
  {
    id: 'ann-2',
    title: 'Pembersihan tangki air',
    category: 'Maintenance',
    status: 'terbit' as const,
    date: 'Terbit 8 Nov 2026',
    content: 'Aliran air akan terhenti sementara pada pukul 10.00 - 12.00 WIB.',
  },
  {
    id: 'ann-3',
    title: 'Batas pembayaran IPL November',
    category: 'Pembayaran',
    status: 'terbit' as const,
    date: 'Terbit 1 Nov 2026',
    content: 'Harap menyelesaikan pembayaran sebelum tanggal 20 November 2026.',
  },
  {
    id: 'ann-4',
    title: 'Jadwal fogging area taman',
    category: 'Info',
    status: 'draf' as const,
    date: 'Disimpan 9 Nov 2026',
    content: 'Fogging nyamuk berkala di taman podium lantai 5 dan ground floor.',
  },
  {
    id: 'ann-5',
    title: 'Perbaikan CCTV lobby',
    category: 'Maintenance',
    status: 'draf' as const,
    date: 'Disimpan 9 Nov 2026',
    content: 'Upgrade firmware kamera pengawas lobby Tower B.',
  },
]

export const dummyRevenue6Months = [
  { month: 'Jun', amount: 251 },
  { month: 'Jul', amount: 265 },
  { month: 'Agu', amount: 278 },
  { month: 'Sep', amount: 282 },
  { month: 'Okt', amount: 301 },
  { month: 'Nov', amount: 298 },
]

export const dummyDebtors = [
  { unit: 'C-08/02', owner: 'Dimas Pratama', duration: '3 bulan', amount: 8700000 },
  { unit: 'D-02/06', owner: 'Agus Santoso', duration: '2 bulan', amount: 3900000 },
  { unit: 'B-14/01', owner: 'Lestari Putri', duration: '2 bulan', amount: 3850000 },
]
