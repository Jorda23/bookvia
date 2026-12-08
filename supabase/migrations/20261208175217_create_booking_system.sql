/*
# Booking & appointments system

1. New Tables
- `services`: bookable services with name, description, duration (minutes), price,
  deposit percentage, and an active flag.
- `business_hours`: one row per day of week (0 = Sunday) with open/close times and
  a closed flag.
- `appointments`: a booking for one service by a customer, with contact details,
  start/end timestamps, status (pending / confirmed / cancelled / completed),
  deposit amount, deposit paid flag, optional notes and a reminder timestamp.

2. Modified Tables
- None.

3. Constraints & Integrity
- `appointments` has an exclusion constraint (btree_gist) that prevents two
  non-cancelled appointments from overlapping in time at the database level.
- Check constraints guard duration, price and deposit percentage ranges.
- Deleting a service that has appointments is blocked (RESTRICT).

4. Seed Data
- `business_hours`: Monday to Friday 09:00-18:00, Saturday 09:00-14:00, Sunday closed.
- `services`: three example services (initial consultation 30 min, full session 60 min,
  group workshop 90 min) with a 20% deposit.

5. Security
- This app has NO sign-in (single-tenant booking site), so RLS policies target
  `anon, authenticated` and intentionally allow public read/write:
  `services` and `business_hours` are public catalog data;
  `appointments` are bookings made by anonymous visitors and managed in an
  open admin panel of the same site.
- RLS is enabled on all three tables with separate SELECT/INSERT/UPDATE/DELETE policies.
- CRUD grants given to anon + authenticated so the Data API can reach the tables.
- Indexes on appointments(starts_at) and appointments(status) for the slot-lookup queries.
*/

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  duration_minutes integer NOT NULL DEFAULT 60 CHECK (duration_minutes BETWEEN 15 AND 480),
  price numeric(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  deposit_percent integer NOT NULL DEFAULT 20 CHECK (deposit_percent BETWEEN 0 AND 100),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS business_hours (
  day_of_week integer PRIMARY KEY CHECK (day_of_week BETWEEN 0 AND 6),
  open_time time NOT NULL DEFAULT '09:00',
  close_time time NOT NULL DEFAULT '18:00',
  closed boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','cancelled','completed')),
  deposit_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
  deposit_paid boolean NOT NULL DEFAULT false,
  notes text,
  reminder_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT appointments_no_overlap
    EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&)
    WHERE (status IN ('pending','confirmed'))
);

CREATE INDEX IF NOT EXISTS appointments_starts_at_idx ON appointments (starts_at);
CREATE INDEX IF NOT EXISTS appointments_status_idx ON appointments (status);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON services TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON business_hours TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON appointments TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_services" ON services;
CREATE POLICY "public_select_services" ON services FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_services" ON services;
CREATE POLICY "public_insert_services" ON services FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_services" ON services;
CREATE POLICY "public_update_services" ON services FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_services" ON services;
CREATE POLICY "public_delete_services" ON services FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_business_hours" ON business_hours;
CREATE POLICY "public_select_business_hours" ON business_hours FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_business_hours" ON business_hours;
CREATE POLICY "public_insert_business_hours" ON business_hours FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_business_hours" ON business_hours;
CREATE POLICY "public_update_business_hours" ON business_hours FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_business_hours" ON business_hours;
CREATE POLICY "public_delete_business_hours" ON business_hours FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_appointments" ON appointments;
CREATE POLICY "public_select_appointments" ON appointments FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_appointments" ON appointments;
CREATE POLICY "public_insert_appointments" ON appointments FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_appointments" ON appointments;
CREATE POLICY "public_update_appointments" ON appointments FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_appointments" ON appointments;
CREATE POLICY "public_delete_appointments" ON appointments FOR DELETE
TO anon, authenticated USING (true);

INSERT INTO business_hours (day_of_week, open_time, close_time, closed) VALUES
  (0, '09:00', '18:00', true),
  (1, '09:00', '18:00', false),
  (2, '09:00', '18:00', false),
  (3, '09:00', '18:00', false),
  (4, '09:00', '18:00', false),
  (5, '09:00', '18:00', false),
  (6, '09:00', '14:00', false)
ON CONFLICT (day_of_week) DO NOTHING;

INSERT INTO services (name, description, duration_minutes, price, deposit_percent) VALUES
  ('Consulta inicial', 'Primera visita para evaluar tus necesidades y diseñar un plan.', 30, 35.00, 20),
  ('Sesión completa', 'Sesión individual completa con seguimiento personalizado.', 60, 60.00, 20),
  ('Taller grupal', 'Sesión grupal práctica con cupo limitado.', 90, 25.00, 20)
ON CONFLICT DO NOTHING;
