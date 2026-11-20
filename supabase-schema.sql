-- ============================================
-- SPENDLY - Apartment Management System
-- Supabase Database Schema
-- ============================================

-- 1. Residents (Penghuni & Unit) table
CREATE TABLE residents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  unit_number TEXT NOT NULL,         -- e.g., "A-12/05"
  tower TEXT NOT NULL,                -- e.g., "Tower A"
  unit_type TEXT NOT NULL,            -- e.g., "2 Kamar, 54 m²"
  owner_name TEXT NOT NULL,           -- Pemilik Sah (Pihak 1)
  owner_nik TEXT,                     -- NIK KTP Pemilik
  management_company TEXT NOT NULL,   -- Pengelola, e.g., "PT Griya Mandiri"
  apartment_name TEXT DEFAULT 'Veloura Residence',

  -- Status Okupansi & Rantai Kepenghunian (Pihak 1 & Pihak 2)
  occupancy_type TEXT DEFAULT 'pemilik' CHECK (occupancy_type IN ('pemilik', 'sewa_pihak_2')),
  
  -- Pihak ke-2 (Penyewa Utama)
  party2_name TEXT,
  party2_phone TEXT,
  party2_nik TEXT,
  party2_lease_period TEXT,
  party2_has_permit BOOLEAN DEFAULT true,

  -- Data Operasional Apartemen
  bill_responsible_party TEXT DEFAULT 'Pihak 1 (Pemilik)',
  access_card_count INT DEFAULT 2,
  parking_slot TEXT,
  concierge_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE residents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own resident data" ON residents
  FOR SELECT USING (auth.uid() = user_id);

-- 2. Bills (Tagihan) table
CREATE TABLE bills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resident_id UUID REFERENCES residents(id) ON DELETE CASCADE,
  bill_type TEXT NOT NULL CHECK (bill_type IN ('ipl', 'air', 'listrik', 'parkir')),
  amount BIGINT NOT NULL,              -- in Rupiah
  period_month INT NOT NULL,           -- 1-12
  period_year INT NOT NULL,
  usage_amount DECIMAL,                -- pemakaian (kWh for listrik, m³ for air)
  usage_unit TEXT,                     -- 'kWh', 'm³', etc.
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'overdue')),
  paid_at TIMESTAMPTZ,
  va_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bills" ON bills
  FOR SELECT USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own bills" ON bills
  FOR UPDATE USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

-- 3. Payments (Pembayaran) table
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resident_id UUID REFERENCES residents(id) ON DELETE CASCADE,
  bill_id UUID REFERENCES bills(id),
  amount BIGINT NOT NULL,
  payment_method TEXT,                -- 'va_bca', 'va_mandiri', 'va_bni', etc.
  va_number TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
  paid_at TIMESTAMPTZ,
  period_label TEXT,                  -- e.g., "November 2026"
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert own payments" ON payments
  FOR INSERT WITH CHECK (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

-- 4. Announcements (Pengumuman) table
CREATE TABLE announcements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT DEFAULT 'info' CHECK (category IN ('info', 'maintenance', 'urgent', 'event')),
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read announcements" ON announcements
  FOR SELECT USING (true);

-- 5. Packages (Paket) table
CREATE TABLE packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resident_id UUID REFERENCES residents(id) ON DELETE CASCADE,
  package_type TEXT NOT NULL CHECK (package_type IN ('paket', 'gofood', 'shopeefood', 'grabfood', 'lainnya')),
  sender_name TEXT,                   -- nama pengirim / restoran
  tracking_number TEXT,
  status TEXT DEFAULT 'arrived' CHECK (status IN ('arrived', 'picked_up')),
  notes TEXT,
  arrived_at TIMESTAMPTZ DEFAULT NOW(),
  picked_up_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own packages" ON packages
  FOR SELECT USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own packages" ON packages
  FOR UPDATE USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

-- 6. Complaints (Pengaduan & Maintenance) table
CREATE TABLE complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_number TEXT NOT NULL UNIQUE,
  resident_id UUID REFERENCES residents(id) ON DELETE SET NULL,
  unit_number TEXT NOT NULL,
  tower TEXT NOT NULL,
  resident_name TEXT NOT NULL,
  resident_phone TEXT NOT NULL,
  occupancy_role TEXT NOT NULL DEFAULT 'Pemilik (Pihak 1)',
  category TEXT NOT NULL CHECK (category IN ('plumbing', 'electricity', 'ac', 'facility', 'cleanliness', 'security')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('darurat', 'tinggi', 'normal')),
  status TEXT DEFAULT 'baru' CHECK (status IN ('baru', 'proses', 'selesai')),
  assigned_technician TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own complaints" ON complaints
  FOR SELECT USING (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert complaints" ON complaints
  FOR INSERT WITH CHECK (
    resident_id IN (SELECT id FROM residents WHERE user_id = auth.uid())
  );

-- ============================================
-- SEED DATA (for demo purposes)
-- Run this after creating a user and resident
-- ============================================

-- Insert sample announcements
INSERT INTO announcements (title, description, category, published_at) VALUES
  ('Pemeliharaan lift Tower A', 'Lift 2 dan 3 tidak beroperasi pukul 09.00–14.00.', 'maintenance', '2026-11-05'),
  ('Pembersihan tangki air', 'Aliran air terhenti sementara pukul 10.00–12.00.', 'maintenance', '2026-11-08'),
  ('Batas pembayaran IPL', 'Bayar sebelum tanggal 20 untuk menghindari denda.', 'info', '2026-11-01'),
  ('Pemadaman listrik terjadwal', 'Akan dilakukan pemadaman listrik untuk maintenance pada lantai 10-15 Tower B.', 'urgent', '2026-11-10'),
  ('Acara BBQ penghuni', 'Acara BBQ bersama di rooftop pada hari Sabtu, 15 November 2026.', 'event', '2026-11-12');
