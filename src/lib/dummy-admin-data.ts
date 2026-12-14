// Dummy data khusus untuk Portal Admin Spendly (Veloura Residence)

export type OccupancyType = 'pemilik' | 'sewa_pihak_2'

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

  // Status Kepenghunian (Hanya Pihak 1 / Pihak 2)
  occupancyType: OccupancyType
  occupantName: string // Nama yang riil menghuni unit saat ini
  occupantPhone: string
  party1: {
    name: string
    phone: string
    nik: string
  }
  party2?: TenantPartyInfo // Pihak ke-2: Penyewa Utama (jika disewakan)

  // Informasi Tambahan Pihak Pengelola Apartemen
  billResponsibleParty: 'Pihak 1 (Pemilik)' | 'Pihak 2 (Penyewa)'
  vehicleType?: 'mobil' | 'motor'
  plateNumber?: string // plat nomor kendaraan (satu kendaraan per unit)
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
    vehicleType: 'mobil',
    plateNumber: 'B 1234 OKT',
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
      name: 'Dr. Budi Santoso (Penyewa Pihak 2)',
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

    // Disewakan ke Pihak ke-2
    occupancyType: 'sewa_pihak_2',
    occupantName: 'Kevin Sanjaya',
    occupantPhone: '0877-2233-4455',
    party1: {
      name: 'Hendra Kusuma (Pemilik Unit)',
      phone: '0821-7766-1209',
      nik: '3172081409790001',
    },
    party2: {
      name: 'Kevin Sanjaya (Penyewa Pihak 2)',
      phone: '0877-2233-4455',
      nik: '3173051010950007',
      leasePeriod: '01 Jan 2026 - 01 Jan 2027',
      monthlyRent: 4500000,
      hasPermit: true,
      notes: 'Karyawan profesional. Surat sewa dan KTP lengkap di manajemen gedung.',
    },
    billResponsibleParty: 'Pihak 2 (Penyewa)',
    accessCardCount: 1,
    parkingSlot: 'B2-08',
    conciergeNotes: 'Penyewa resmi terdaftar. Paket dan surat concierge langsung atas nama Kevin Sanjaya.',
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

    // Disewakan ke Pihak ke-2
    occupancyType: 'sewa_pihak_2',
    occupantName: 'Michael Tanaka',
    occupantPhone: '0819-0102-0304',
    party1: {
      name: 'Dimas Pratama (Pemilik Unit)',
      phone: '0878-4455-6021',
      nik: '3174061805900002',
    },
    party2: {
      name: 'Michael Tanaka (Penyewa Pihak 2)',
      phone: '0819-0102-0304',
      nik: 'Paspor: E78990112',
      leasePeriod: '01 Mar 2026 - 28 Feb 2027',
      hasPermit: false,
      notes: 'Penyewa WNA belum menyerahkan update KITAS/izin tinggal terbaru ke manajemen pengelola.',
    },
    billResponsibleParty: 'Pihak 1 (Pemilik)',
    accessCardCount: 2,
    parkingSlot: 'B1-15',
    conciergeNotes: 'PERHATIAN: Tunggakan mencapai 3 bulan (Rp 8.700.000). Surat peringatan SP-2 telah dititipkan ke security lobby.',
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

// Data Pengaduan & Keluhan dari Penghuni (Apartment Maintenance Helpdesk)
export interface ComplaintProgressLog {
  time: string
  message: string
  actor: 'Admin' | 'Teknisi' | 'Penghuni'
  status: 'baru' | 'proses' | 'selesai'
}

export interface AdminComplaintItem {
  id: string
  ticketNumber: string
  unit: string
  tower: string
  residentName: string
  residentPhone: string
  occupancyRole: 'Pemilik (Pihak 1)' | 'Penyewa (Pihak 2)'
  category: 'plumbing' | 'electricity' | 'ac' | 'facility' | 'cleanliness' | 'security'
  title: string
  description: string
  photoUrl?: string
  priority: 'darurat' | 'tinggi' | 'normal'
  status: 'baru' | 'proses' | 'selesai'
  createdAt: string
  updatedAt?: string
  assignedTechnician?: string
  estimatedCompletion?: string
  notes?: string
  residentConfirmed?: boolean
  progressLogs?: ComplaintProgressLog[]
}

export const dummyComplaints: AdminComplaintItem[] = [
  {
    id: 'c-1',
    ticketNumber: 'TKT-2026-081',
    unit: 'A-12/05',
    tower: 'Tower A',
    residentName: 'Okta',
    residentPhone: '0812-3456-7891',
    occupancyRole: 'Pemilik (Pihak 1)',
    category: 'plumbing',
    title: 'Pipa wastafel dapur rembes dan bocor',
    description: 'Air pembuangan wastafel menetes di dalam lemari kabinet. Perlu penggantian seal pipa atau saringan saluran sebelum merembes ke lantai bawah.',
    photoUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80',
    priority: 'darurat',
    status: 'baru',
    createdAt: 'Hari ini, 10:15 WIB',
    updatedAt: 'Hari ini, 10:15 WIB',
    assignedTechnician: 'Belum Ditugaskan',
    notes: 'Penghuni minta teknisi datang di atas jam 13:00 WIB.',
    progressLogs: [
      {
        time: 'Hari ini, 10:15 WIB',
        message: 'Tiket pengaduan masuk dari Unit A-12/05 dan sedang menunggu penugasan teknisi.',
        actor: 'Penghuni',
        status: 'baru',
      },
    ],
  },
  {
    id: 'c-2',
    ticketNumber: 'TKT-2026-080',
    unit: 'C-08/02',
    tower: 'Tower C',
    residentName: 'Dimas Pratama',
    residentPhone: '0878-4455-6021',
    occupancyRole: 'Pemilik (Pihak 1)',
    category: 'facility',
    title: 'Sensor kartu akses lift Tower C error',
    description: 'Saat tap kartu di lift car nomor 2 lantai 8, tombol tidak merespon dan kartu sering ditolak.',
    priority: 'tinggi',
    status: 'proses',
    createdAt: 'Kemarin, 16:30 WIB',
    updatedAt: 'Hari ini, 09:00 WIB',
    assignedTechnician: 'Pak Budi (Teknisi Lift & IT)',
    estimatedCompletion: 'Hari ini, 16:00 WIB',
    notes: 'Sedang diperiksa modul pembaca RFID lift bersama vendor.',
    progressLogs: [
      {
        time: 'Kemarin, 16:30 WIB',
        message: 'Laporan diterima oleh tim Building Management.',
        actor: 'Penghuni',
        status: 'baru',
      },
      {
        time: 'Hari ini, 09:00 WIB',
        message: 'Pak Budi ditugaskan dan sedang memeriksa modul pembaca RFID lift bersama vendor.',
        actor: 'Admin',
        status: 'proses',
      },
    ],
  },
  {
    id: 'c-3',
    ticketNumber: 'TKT-2026-079',
    unit: 'B-03/11',
    tower: 'Tower B',
    residentName: 'Dr. Budi Santoso',
    residentPhone: '0811-9876-5432',
    occupancyRole: 'Penyewa (Pihak 2)',
    category: 'ac',
    title: 'AC kamar utama bising dan tidak dingin',
    description: 'Outdoor unit AC di balkon bergetar keras dan blower indoor hanya mengeluarkan angin tanpa pendingin.',
    photoUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    priority: 'tinggi',
    status: 'baru',
    createdAt: 'Hari ini, 08:45 WIB',
    updatedAt: 'Hari ini, 08:45 WIB',
    assignedTechnician: 'Belum Ditugaskan',
    notes: 'Penyewa meminta konfirmasi jadwal kunjungan teknisi AC via WhatsApp.',
    progressLogs: [
      {
        time: 'Hari ini, 08:45 WIB',
        message: 'Laporan gangguan AC diterima dan masuk antrean penugasan.',
        actor: 'Penghuni',
        status: 'baru',
      },
    ],
  },
  {
    id: 'c-4',
    ticketNumber: 'TKT-2026-075',
    unit: 'D-02/06',
    tower: 'Tower D',
    residentName: 'Sarah Anindya',
    residentPhone: '0878-1122-3344',
    occupancyRole: 'Penyewa (Pihak 2)',
    category: 'facility',
    title: 'Lampu koridor depan unit 06 padam',
    description: 'Lampu downlight lorong depan unit 06 padam sejak kemarin malam.',
    priority: 'normal',
    status: 'selesai',
    createdAt: '12 Nov 2026',
    updatedAt: '12 Nov 2026, 15:20 WIB',
    assignedTechnician: 'Pak Yanto (Teknisi Listrik)',
    notes: 'Bohlam LED sudah diganti baru dan berfungsi normal.',
    residentConfirmed: true,
    progressLogs: [
      {
        time: '12 Nov 2026, 09:00 WIB',
        message: 'Laporan diterima pengelola.',
        actor: 'Penghuni',
        status: 'baru',
      },
      {
        time: '12 Nov 2026, 11:30 WIB',
        message: 'Pak Yanto menuju lokasi untuk pengecekan instalasi.',
        actor: 'Teknisi',
        status: 'proses',
      },
      {
        time: '12 Nov 2026, 15:20 WIB',
        message: 'Bohlam LED sudah diganti baru dan berfungsi normal.',
        actor: 'Teknisi',
        status: 'selesai',
      },
    ],
  },
]

export interface AdminPackageItem {
  id: string
  unit: string
  owner: string
  type: 'gofood' | 'shopeefood' | 'grabfood' | 'paket'
  sender: string
  trackingNumber: string | null
  time: string
  arrived_at: string
  notes: string
  status: 'di_lobby' | 'sudah_diambil'
}

export const dummyAdminPackages: AdminPackageItem[] = [
  {
    id: 'p-1',
    unit: 'A-12/05',
    owner: 'Okta',
    type: 'gofood',
    sender: "McDonald's Sudirman",
    trackingNumber: null,
    time: '12:15 WIB',
    arrived_at: '2026-11-29T12:15:00',
    notes: 'Driver menunggu di lobby utama Tower A',
    status: 'di_lobby',
  },
  {
    id: 'p-1b',
    unit: 'A-12/05',
    owner: 'Okta',
    type: 'paket',
    sender: 'Tokopedia - Elektronik Store',
    trackingNumber: 'JNE1234567890',
    time: '10:30 WIB',
    arrived_at: '2026-11-29T10:30:00',
    notes: 'Paket besar, dititipkan di meja Concierge Tower A',
    status: 'di_lobby',
  },
  {
    id: 'p-1c',
    unit: 'A-12/05',
    owner: 'Okta',
    type: 'shopeefood',
    sender: 'Kopi Kenangan',
    trackingNumber: null,
    time: '14:00 WIB',
    arrived_at: '2026-11-29T14:00:00',
    notes: 'Disimpan di meja Concierge Tower A',
    status: 'di_lobby',
  },
  {
    id: 'p-2',
    unit: 'B-03/11',
    owner: 'Dr. Budi Santoso',
    type: 'paket',
    sender: 'Tokopedia (Elektronik Store)',
    trackingNumber: 'JNE8899221144',
    time: '13:30 WIB',
    arrived_at: '2026-11-29T13:30:00',
    notes: 'Paket kardus sedang, disimpan di rak A2',
    status: 'di_lobby',
  },
  {
    id: 'p-3',
    unit: 'C-08/02',
    owner: 'Dimas Pratama',
    type: 'shopeefood',
    sender: 'Kopi Kenangan Tower B',
    trackingNumber: null,
    time: '12:45 WIB',
    arrived_at: '2026-11-29T12:45:00',
    notes: 'Titip di meja security lobby',
    status: 'di_lobby',
  },
  {
    id: 'p-4',
    unit: 'A-05/07',
    owner: 'Siti Rahma',
    type: 'paket',
    sender: 'Shopee Official Store',
    trackingNumber: 'SPX09988112',
    time: '10:10 WIB',
    arrived_at: '2026-11-29T10:10:00',
    notes: 'Paket amplop dokumen penting',
    status: 'sudah_diambil',
  },
  {
    id: 'p-5',
    unit: 'A-12/05',
    owner: 'Okta',
    type: 'paket',
    sender: 'Shopee - Fashion Hub',
    trackingNumber: 'SiCepat0098765',
    time: '09:00 WIB',
    arrived_at: '2026-11-28T09:00:00',
    notes: 'Diterima langsung oleh pemilik unit',
    status: 'sudah_diambil',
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
  {
    id: 'v-7',
    time: '08 Nov, 09:30 WIB',
    unit: 'B-14/01',
    owner: 'Lestari Putri',
    bank: 'BCA',
    amount: 3850000,
    status: 'menunggu' as const,
  },
  {
    id: 'v-8',
    time: '07 Nov, 19:15 WIB',
    unit: 'A-09/12',
    owner: 'Budi Santoso',
    bank: 'BNI',
    amount: 2150000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-9',
    time: '07 Nov, 16:40 WIB',
    unit: 'C-11/04',
    owner: 'Nadia Larasati',
    bank: 'Mandiri',
    amount: 2450000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-10',
    time: '07 Nov, 13:10 WIB',
    unit: 'D-05/09',
    owner: 'Reza Mahendra',
    bank: 'BRI',
    amount: 1750000,
    status: 'gagal' as const,
  },
  {
    id: 'v-11',
    time: '06 Nov, 18:05 WIB',
    unit: 'A-15/03',
    owner: 'Clara Wijaya',
    bank: 'BCA',
    amount: 3120000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-12',
    time: '06 Nov, 14:22 WIB',
    unit: 'B-07/08',
    owner: 'Fajar Nugroho',
    bank: 'BNI',
    amount: 1925000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-13',
    time: '06 Nov, 10:15 WIB',
    unit: 'C-04/10',
    owner: 'Dewi Anggraini',
    bank: 'Mandiri',
    amount: 2680000,
    status: 'terverifikasi' as const,
  },
  {
    id: 'v-14',
    time: '05 Nov, 16:50 WIB',
    unit: 'D-11/01',
    owner: 'Yoga Pratama',
    bank: 'BCA',
    amount: 2340000,
    status: 'terverifikasi' as const,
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
