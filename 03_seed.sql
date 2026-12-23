-- ============================================================================
-- collectionOS: Seed / Dummy Data untuk Testing DC, FC, & SPV Dashboard
-- Target: PostgreSQL / Supabase
-- ============================================================================

-- Catatan:
-- Di Supabase, tabel public.profiles punya Foreign Key ke auth.users(id).
-- Script ini pakai UUID statis biar gampang dipakai ulang & idempotent (ON CONFLICT DO NOTHING).

-- 1. SEED auth.users (Khusus testing di Supabase SQL Editor)
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data
) VALUES
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'spv@collectionos.demo', '', NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}'),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dc.sari@collectionos.demo', '', NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}'),
  ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dc.rina@collectionos.demo', '', NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}'),
  ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'fc.budi@collectionos.demo', '', NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}'),
  ('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'fc.andi@collectionos.demo', '', NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}')
ON CONFLICT (id) DO NOTHING;

-- 2. SEED public.profiles (1 SPV, 2 Deskcall, 2 Field Collector)
INSERT INTO public.profiles (id, full_name, email, role, branch_name, area_cluster, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Darmawan (SPV)', 'spv@collectionos.demo', 'spv', 'Tangerang Kota', 'ALL', TRUE),
  ('22222222-2222-2222-2222-222222222222', 'Sari Puspita', 'dc.sari@collectionos.demo', 'deskcall', 'Tangerang Kota', 'Desk-1', TRUE),
  ('33333333-3333-3333-3333-333333333333', 'Rina Marlina', 'dc.rina@collectionos.demo', 'deskcall', 'Tangerang Kota', 'Desk-2', TRUE),
  ('44444444-4444-4444-4444-444444444444', 'Budi Santoso', 'fc.budi@collectionos.demo', 'field_collector', 'Tangerang Kota', 'Ciledug', TRUE),
  ('55555555-5555-5555-5555-555555555555', 'Andi Saputra', 'fc.andi@collectionos.demo', 'field_collector', 'Tangerang Kota', 'Cipondoh', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 3. SEED public.loans (8 Nasabah Dummy: kombinasi DPD 1-30, 31-60, & 60+)
INSERT INTO public.loans (
  id, loan_number, customer_name, phone_number, address, area_cluster,
  latitude, longitude, dpd, outstanding_amount, installment_amount, branch_name
) VALUES
  ('aaaaaaaa-0001-0001-0001-000000000001', 'LN-2026-0001', 'Hendra Wijaya', '6281234567801', 'Jl. Hos Cokroaminoto No. 12, Ciledug', 'Ciledug', -6.2383000, 106.7119000, 24, 2450000, 650000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000002', 'LN-2026-0002', 'Siti Rahmawati', '6281234567802', 'Perum Poris Indah Blok B3/10, Cipondoh', 'Cipondoh', -6.1783000, 106.6789000, 15, 1150000, 400000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000003', 'LN-2026-0003', 'Agus Pratama', '6281234567803', 'Jl. Raden Fatah No. 45, Sudimara', 'Ciledug', -6.2451000, 106.7052000, 38, 4200000, 950000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000004', 'LN-2026-0004', 'Dewi Lestari', '6281234567804', 'Jl. KH Hasyim Ashari No. 88, Cipondoh', 'Cipondoh', -6.1852000, 106.6821000, 7, 850000, 300000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000005', 'LN-2026-0005', 'Rudi Hartono', '6281234567805', 'Komp. Pinang Griya Permai C2/5', 'Cipondoh', -6.2120000, 106.6915000, 52, 5600000, 1200000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000006', 'LN-2026-0006', 'Nadia Kusuma', '6281234567806', 'Jl. Mencong Raya No. 19, Ciledug', 'Ciledug', -6.2314000, 106.7210000, 12, 1800000, 500000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000007', 'LN-2026-0007', 'Fajar Nugroho', '6281234567807', 'Jl. dr. Cipto Mangunkusumo No. 7, Paninggilan', 'Ciledug', -6.2290000, 106.7098000, 67, 7300000, 1500000, 'Tangerang Kota'),
  ('aaaaaaaa-0001-0001-0001-000000000008', 'LN-2026-0008', 'Lina Marlina', '6281234567808', 'Jl. Maulana Hasanuddin No. 31, Cipondoh', 'Cipondoh', -6.1715000, 106.6704000, 19, 1450000, 450000, 'Tangerang Kota')
ON CONFLICT (loan_number) DO NOTHING;

-- 4. SEED public.assignments (Hari Ini: CURRENT_DATE)
-- 5 tugas DC + 5 tugas FC (beberapa akun sengaja di-assign ke DC & FC sekaligus untuk testing multi-channel)
INSERT INTO public.assignments (id, loan_id, agent_id, channel, assigned_date, priority_score, status, notes) VALUES
  -- Deskcall: Sari
  ('bbbbbbbb-0001-0001-0001-000000000001', 'aaaaaaaa-0001-0001-0001-000000000001', '22222222-2222-2222-2222-222222222222', 'DC', CURRENT_DATE, 9, 'ptp', 'PTP jatuh tempo minggu ini'),
  ('bbbbbbbb-0001-0001-0001-000000000002', 'aaaaaaaa-0001-0001-0001-000000000002', '22222222-2222-2222-2222-222222222222', 'DC', CURRENT_DATE, 8, 'in_progress', 'Coba call ulang sore'),
  ('bbbbbbbb-0001-0001-0001-000000000003', 'aaaaaaaa-0001-0001-0001-000000000004', '22222222-2222-2222-2222-222222222222', 'DC', CURRENT_DATE, 7, 'paid', 'Sudah transfer angsuran'),

  -- Deskcall: Rina
  ('bbbbbbbb-0001-0001-0001-000000000004', 'aaaaaaaa-0001-0001-0001-000000000006', '33333333-3333-3333-3333-333333333333', 'DC', CURRENT_DATE, 8, 'in_progress', 'Refused sementara'),
  ('bbbbbbbb-0001-0001-0001-000000000005', 'aaaaaaaa-0001-0001-0001-000000000008', '33333333-3333-3333-3333-333333333333', 'DC', CURRENT_DATE, 6, 'pending', 'Belum dihubungi hari ini'),

  -- Field Collector: Budi (Cluster Ciledug)
  ('bbbbbbbb-0001-0001-0001-000000000006', 'aaaaaaaa-0001-0001-0001-000000000001', '44444444-4444-4444-4444-444444444444', 'FC', CURRENT_DATE, 9, 'ptp', 'Follow up HV + konfirmasi PTP'),
  ('bbbbbbbb-0001-0001-0001-000000000007', 'aaaaaaaa-0001-0001-0001-000000000003', '44444444-4444-4444-4444-444444444444', 'FC', CURRENT_DATE, 10, 'in_progress', 'Prioritas DPD 38'),
  ('bbbbbbbb-0001-0001-0001-000000000008', 'aaaaaaaa-0001-0001-0001-000000000007', '44444444-4444-4444-4444-444444444444', 'FC', CURRENT_DATE, 10, 'pending', 'HV DPD 60+'),

  -- Field Collector: Andi (Cluster Cipondoh)
  ('bbbbbbbb-0001-0001-0001-000000000009', 'aaaaaaaa-0001-0001-0001-000000000002', '55555555-5555-5555-5555-555555555555', 'FC', CURRENT_DATE, 8, 'paid', 'Bayar tunai di lokasi'),
  ('bbbbbbbb-0001-0001-0001-000000000010', 'aaaaaaaa-0001-0001-0001-000000000005', '55555555-5555-5555-5555-555555555555', 'FC', CURRENT_DATE, 9, 'pending', 'Kunjungan sore setelah jam kerja')
ON CONFLICT (loan_id, channel, assigned_date) DO NOTHING;

-- 5. SEED public.collection_activities (Log DC & FC + kolom siap Fase 2)
INSERT INTO public.collection_activities (
  id, assignment_id, loan_id, agent_id, channel,
  activity_at, disposition, is_contacted, ptp_date, ptp_amount, paid_amount, notes,
  phone_dialed, call_duration_sec, recording_url, vendor_call_id,
  checkin_at, checkin_lat, checkin_lng, photo_url
) VALUES
  -- Aktivitas DC: Sari (PTP)
  (
    'cccccccc-0001-0001-0001-000000000001', 'bbbbbbbb-0001-0001-0001-000000000001',
    'aaaaaaaa-0001-0001-0001-000000000001', '22222222-2222-2222-2222-222222222222', 'DC',
    NOW() - INTERVAL '3 hours', 'Connected - PTP', TRUE, CURRENT_DATE + 2, 650000, 0,
    'Nasabah janji bayar 1 angsuran saat gajian tgl 25.',
    '6281234567801', 145, 'https://example.com/recordings/demo-call-001.mp3', 'CALL-DEMO-001',
    NULL, NULL, NULL, NULL
  ),
  -- Aktivitas DC: Sari (No Answer)
  (
    'cccccccc-0001-0001-0001-000000000002', 'bbbbbbbb-0001-0001-0001-000000000002',
    'aaaaaaaa-0001-0001-0001-000000000002', '22222222-2222-2222-2222-222222222222', 'DC',
    NOW() - INTERVAL '2 hours', 'No Answer', FALSE, NULL, 0, 0,
    'Nada sambung aktif tapi tidak diangkat, sudah kirim template WA.',
    '6281234567802', 28, NULL, 'CALL-DEMO-002',
    NULL, NULL, NULL, NULL
  ),
  -- Aktivitas DC: Sari (Paid)
  (
    'cccccccc-0001-0001-0001-000000000003', 'bbbbbbbb-0001-0001-0001-000000000003',
    'aaaaaaaa-0001-0001-0001-000000000004', '22222222-2222-2222-2222-222222222222', 'DC',
    NOW() - INTERVAL '1 hour', 'Connected - Paid', TRUE, NULL, 0, 300000,
    'Sudah bayar via VA, mutasi terkonfirmasi.',
    '6281234567804', 92, 'https://example.com/recordings/demo-call-003.mp3', 'CALL-DEMO-003',
    NULL, NULL, NULL, NULL
  ),
  -- Aktivitas DC: Rina (Refused)
  (
    'cccccccc-0001-0001-0001-000000000004', 'bbbbbbbb-0001-0001-0001-000000000004',
    'aaaaaaaa-0001-0001-0001-000000000006', '33333333-3333-3333-3333-333333333333', 'DC',
    NOW() - INTERVAL '90 minutes', 'Connected - Refused', TRUE, NULL, 0, 0,
    'Nasabah minta keringanan denda, eskalasi ke SPV.',
    '6281234567806', 210, 'https://example.com/recordings/demo-call-004.mp3', 'CALL-DEMO-004',
    NULL, NULL, NULL, NULL
  ),
  -- Aktivitas FC: Budi (HV - PTP)
  (
    'cccccccc-0001-0001-0001-000000000005', 'bbbbbbbb-0001-0001-0001-000000000006',
    'aaaaaaaa-0001-0001-0001-000000000001', '44444444-4444-4444-4444-444444444444', 'FC',
    NOW() - INTERVAL '2 hours', 'Bertemu - PTP', TRUE, CURRENT_DATE + 2, 650000, 0,
    'Bertemu langsung dengan istri nasabah, rumah terawat dan kooperatif.',
    NULL, 0, NULL, NULL,
    NOW() - INTERVAL '2 hours 10 minutes', -6.2383120, 106.7119050, 'https://placehold.co/600x400/e2e8f0/475569?text=Foto+HV+Hendra'
  ),
  -- Aktivitas FC: Budi (HV - Tidak Ditemui)
  (
    'cccccccc-0001-0001-0001-000000000006', 'bbbbbbbb-0001-0001-0001-000000000007',
    'aaaaaaaa-0001-0001-0001-000000000003', '44444444-4444-4444-4444-444444444444', 'FC',
    NOW() - INTERVAL '45 minutes', 'Tidak Ditemui', FALSE, NULL, 0, 0,
    'Rumah terkunci, info tetangga nasabah baru pulang kerja jam 19.00.',
    NULL, 0, NULL, NULL,
    NOW() - INTERVAL '50 minutes', -6.2451020, 106.7052110, 'https://placehold.co/600x400/e2e8f0/475569?text=Foto+HV+Agus'
  ),
  -- Aktivitas FC: Andi (HV - Bayar)
  (
    'cccccccc-0001-0001-0001-000000000007', 'bbbbbbbb-0001-0001-0001-000000000009',
    'aaaaaaaa-0001-0001-0001-000000000002', '55555555-5555-5555-5555-555555555555', 'FC',
    NOW() - INTERVAL '1 hour', 'Bertemu - Bayar', TRUE, NULL, 0, 400000,
    'Pembayaran tunai diterima langsung, kwitansi sudah diberikan.',
    NULL, 0, NULL, NULL,
    NOW() - INTERVAL '1 hour 15 minutes', -6.1783040, 106.6789080, 'https://placehold.co/600x400/e2e8f0/475569?text=Kwitansi+Siti'
  )
ON CONFLICT (id) DO NOTHING;

-- 6. VERIFIKASI LANGSUNG VIEW SPV
SELECT * FROM public.v_spv_daily_funnel
ORDER BY channel, agent_name;