// Dummy data khusus untuk Portal Admin Spendly (Veloura Residence)

export type OccupancyType = 'pemilik' | 'sewa_pihak_2' | 'subsewa_pihak_3'

export interface TenantPartyInfo {
  name: string
  phone: string
  nik?: string
  leasePeriod?: string // e.g. "Jan 2026 - Des 2026"
  monthlyRent?: number
  hasPermit?: boolean // Izin sewa terdaftar di manajemen pengelola
  notes?: string
}

export interface AdminUnitItem {
  id: string
  unit: string
  tower: string
  owner: string // Pihak 1 (Pemilik Sah)
  type: string
  area: number
  contact: string // Kontak utama yang aktif dihubungi manajemen
  status: 'lunas' | 'belum_bayar' | 'menunggu' | 'menunggak'
  iplAmount: number
  airMeterAwal: number
  airMeterAkhir: number
  listrikMeterAwal: number
  listrikMeterAkhir: number

  // Status Kepenghunian (Pihak 1 / Pihak 2 / Pihak 3)
  occupancyType: OccupancyType
  occupantName: string // Nama yang riil menghuni unit saat ini
  occupantPhone: string
  party1: {
    name: string
    phone: string
    nik: string
  }
  party2?: TenantPartyInfo // Pihak ke-2: Penyewa Utama
  party3?: TenantPartyInfo // Pihak ke-3: Disewakan lagi (Sub-sewa)

  // Informasi Tambahan Pihak Pengelola Apartemen
  billResponsibleParty: 'Pihak 1 (Pemilik)' | 'Pihak 2 (Penyewa)' | 'Pihak 3 (Sub-penyewa)'
  accessCardCount: number
  parkingSlot?: string
  conciergeNotes?: string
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

    // Dihuni Sendiri oleh Pemilik
    occupancyType: 'pemilik',
    occupantName: 'Okta (Pemilik)',
    occupantPhone: '0812-3456-7891',
    party1: {
      name: 'Okta',
      phone: '0812-3456-7891',
      nik: '3171012908920002',
    },
    billResponsibleParty: 'Pihak 1 (Pemilik)',
    accessCardCount: 2,
    parkingSlot: 'B1-04',
    conciergeNotes: 'Dihuni langsung oleh pemilik unit. Memiliki 1 stiker parkir mobil resmi.',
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

    // Dihuni Sendiri oleh Pemilik
    occupancyType: 'pemilik',
    occupantName: 'Siti Rahma',
    occupantPhone: '0813-2211-4590',
    party1: {
      name: 'Siti Rahma',
      phone: '0813-2211-4590',
      nik: '3174095604880004',
    },
    billResponsibleParty: 'Pihak 1 (Pemilik)',
    accessCardCount: 1,
    parkingSlot: 'B2-19',
    conciergeNotes: 'Pembayaran IPL selalu otomatis via autodebet BCA.',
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

    // Disewakan ke Pihak ke-2 (Penyewa Utama)
    occupancyType: 'sewa_pihak_2',
    occupantName: 'Dr. Budi Santoso',
    occupantPhone: '0811-9876-5432',
    party1: {
      name: 'Rina Wulandari (Pemilik Sah)',
      phone: '0857-9012-3344',
      nik: '3273016503850001',
    },
    party2: {
      name: 'Dr. Budi Santoso (Penyewa Pihak ke-2)',
      phone: '0811-9876-5432',
      nik: '3175021207800003',
      leasePeriod: '01 Jan 2026 - 31 Des 2026',
      monthlyRent: 8500000,
      hasPermit: true,
      notes: 'Surat perjanjian sewa bermaterai sudah diserahkan ke kantor pengelola. Izin tinggal 1 tahun.',
    },
    billResponsibleParty: 'Pihak 2 (Penyewa)',
    accessCardCount: 2,
    parkingSlot: 'B1-22',
    conciergeNotes: 'Tagihan utilitas dibayarkan langsung oleh penyewa (Dr. Budi). Jika ada keterlambatan, pengelola menghubungi Pihak 1 & 2.',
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

    // Disewakan Kembali ke Pihak ke-3 (Sub-sewa)
    occupancyType: 'subsewa_pihak_3',
    occupantName: 'Kevin Sanjaya',
    occupantPhone: '0877-2233-4455',
    party1: {
      name: 'Hendra Kusuma (Pemilik Unit)',
      phone: '0821-7766-1209',
      nik: '3172081409790001',
    },
    party2: {
      name: 'PT Mitra Sukses Property (Penyewa Utama / Pihak 2)',
      phone: '0813-8899-0011',
      nik: 'NPWP: 01.234.567.8-012.000',
      leasePeriod: 'Jan 2025 - Jan 2027 (Kontrak 2 Tahun)',
      hasPermit: true,
      notes: 'Perusahaan properti menyewa jangka panjang untuk unit korporat.',
    },
    party3: {
      name: 'Kevin Sanjaya (Penghuni Riil / Pihak ke-3)',
      phone: '0877-2233-4455',
      nik: '3173051010950007',
      leasePeriod: 'Juli 2026 - Juli 2027',
      hasPermit: true,
      notes: 'Karyawan relokasi yang ditempatkan oleh PT Mitra Sukses. KTP & surat keterangan kerja lengkap.',
    },
    billResponsibleParty: 'Pihak 2 (Penyewa)',
    accessCardCount: 1,
    parkingSlot: 'B2-08',
    conciergeNotes: 'Sub-sewa resmi dengan sepengetahuan pemilik unit. Kunci dan paket diterima atas nama Kevin Sanjaya.',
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

    // Disewakan ke Pihak ke-3 (Sub-sewa Tanpa Izin Awal / Menunggak Kritis)
    occupancyType: 'subsewa_pihak_3',
    occupantName: 'Michael Tanaka',
    occupantPhone: '0819-0102-0304',
    party1: {
      name: 'Dimas Pratama (Pemilik Unit)',
      phone: '0878-4455-6021',
      nik: '3174061805900002',
    },
    party2: {
      name: 'Agen Sewa Apartemen Kilat (Pihak 2)',
      phone: '0812-4455-6677',
      leasePeriod: '01 Mar 2026 - 28 Feb 2027',
      hasPermit: false,
      notes: 'Disewakan pihak 2 tanpa melapor perubahan penghuni ke manajemen gedung.',
    },
    party3: {
      name: 'Michael Tanaka (Penghuni Riil / Pihak ke-3)',
      phone: '0819-0102-0304',
      nik: 'Paspor: E78990112',
      leasePeriod: 'Sep 2026 - Mar 2027',
      hasPermit: false,
      notes: 'Warga negara asing. Mengaku telah membayar biaya sewa ke pihak 2, tetapi tagihan IPL menunggak 3 bulan.',
    },
    billResponsibleParty: 'Pihak 1 (Pemilik)',
    accessCardCount: 2,
    parkingSlot: 'B1-15',
    conciergeNotes: 'PERHATIAN: Tunggakan mencapai 3 bulan (Rp 8.700.000). Surat peringatan fisik SP-2 sudah dititipkan ke security lobby.',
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

    // Disewakan ke Pihak ke-2
    occupancyType: 'sewa_pihak_2',
    occupantName: 'David Christian',
    occupantPhone: '0818-5544-3322',
    party1: {
      name: 'Maya Anggraeni (Pemilik Unit)',
      phone: '0812-6687-3385',
      nik: '3171096702870005',
    },
    party2: {
      name: 'David Christian (Penyewa Pihak 2)',
      phone: '0818-5544-3322',
      nik: '3175082103890001',
      leasePeriod: '15 Feb 2026 - 14 Feb 2027',
      monthlyRent: 14000000,
      hasPermit: true,
      notes: 'Keluarga ekspatriat 3 orang. Surat izin hunian resmi telah disetujui Building Manager.',
    },
    billResponsibleParty: 'Pihak 2 (Penyewa)',
    accessCardCount: 3,
    parkingSlot: 'B1-02 & B1-03',
    conciergeNotes: 'Penyewa memiliki 2 slot parkir mobil dan 3 kartu akses.',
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

    // Disewakan ke Pihak ke-2
    occupancyType: 'sewa_pihak_2',
    occupantName: 'Sarah Anindya',
    occupantPhone: '0878-1122-3344',
    party1: {
      name: 'Agus Santoso (Pemilik Unit)',
      phone: '0896-1554-7788',
      nik: '3271031508820003',
    },
    party2: {
      name: 'Sarah Anindya (Penyewa Pihak 2)',
      phone: '0878-1122-3344',
      nik: '3172045501970002',
      leasePeriod: '01 Nov 2026 - 01 Nov 2027',
      monthlyRent: 5500000,
      hasPermit: true,
      notes: 'Penyewa baru masuk bulan November 2026. Deposit fasilitas Rp 5.000.000 di pengelola.',
    },
    billResponsibleParty: 'Pihak 2 (Penyewa)',
    accessCardCount: 1,
    parkingSlot: 'B2-31',
    conciergeNotes: 'Penghuni baru. Surat serah terima kunci sudah ditandatangani di reception.',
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
