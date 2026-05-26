-- ══════════════════════════════════════════════════════════════════════
--  THE HOTELIER — Complete Database Schema v5.4
--  Compatible with: SQLite (development) and PostgreSQL (production)
--  Notes:
--    • SQLite uses INTEGER PRIMARY KEY AUTOINCREMENT
--    • PostgreSQL: swap INTEGER→SERIAL, datetime('now')→NOW(), etc.
-- ══════════════════════════════════════════════════════════════════════

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  uid           TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  phone         TEXT,
  password      TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'guest' CHECK (role IN ('guest','staff','admin')),
  avatar        TEXT,
  referral_code TEXT UNIQUE,
  referred_by   TEXT REFERENCES users(referral_code),
  is_verified   INTEGER NOT NULL DEFAULT 0,
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ROOMS
CREATE TABLE IF NOT EXISTS rooms (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  room_number     TEXT UNIQUE NOT NULL,
  type            TEXT NOT NULL CHECK (type IN ('standard','deluxe','suite','presidential')),
  floor           INTEGER NOT NULL DEFAULT 1,
  status          TEXT NOT NULL DEFAULT 'available'
                    CHECK (status IN ('available','occupied','cleaning','maintenance','reserved')),
  price_per_night REAL NOT NULL,
  max_occupancy   INTEGER NOT NULL DEFAULT 2,
  amenities       TEXT NOT NULL DEFAULT '[]',
  description     TEXT,
  image_url       TEXT,
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- KEY CARDS
CREATE TABLE IF NOT EXISTS key_cards (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  card_uid        TEXT UNIQUE NOT NULL,
  type            TEXT NOT NULL DEFAULT 'guest'
                    CHECK (type IN ('guest','staff','master')),
  status          TEXT NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active','inactive','lost','expired')),
  assigned_to     TEXT,
  assigned_to_id  INTEGER REFERENCES users(id),
  room_id         INTEGER REFERENCES rooms(id),
  room_number     TEXT,
  issued_at       TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at      TEXT,
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ACCESS LOGS
CREATE TABLE IF NOT EXISTS access_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  key_card_id   INTEGER REFERENCES key_cards(id),
  card_uid      TEXT NOT NULL,
  room_id       INTEGER REFERENCES rooms(id),
  room_number   TEXT,
  action        TEXT NOT NULL CHECK (action IN ('entry','exit','denied','override')),
  result        TEXT NOT NULL CHECK (result IN ('granted','denied')),
  reason        TEXT,
  performed_by  TEXT,
  is_override   INTEGER NOT NULL DEFAULT 0,
  timestamp     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_ref     TEXT UNIQUE NOT NULL,
  guest_id        INTEGER REFERENCES users(id),
  guest_name      TEXT NOT NULL,
  guest_email     TEXT NOT NULL,
  guest_phone     TEXT,
  room_id         INTEGER REFERENCES rooms(id),
  room_number     TEXT NOT NULL,
  room_type       TEXT NOT NULL,
  check_in        TEXT NOT NULL,
  check_out       TEXT NOT NULL,
  nights          INTEGER NOT NULL,
  guests          INTEGER NOT NULL DEFAULT 1,
  amount          REAL NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','confirmed','checked_in','checked_out','cancelled')),
  payment_status  TEXT NOT NULL DEFAULT 'unpaid'
                    CHECK (payment_status IN ('unpaid','partial','paid','refunded')),
  payment_method  TEXT,
  payment_ref     TEXT,
  special_requests TEXT,
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- HOUSEKEEPING TASKS
CREATE TABLE IF NOT EXISTS housekeeping_tasks (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id       INTEGER REFERENCES rooms(id),
  room_number   TEXT NOT NULL,
  task_type     TEXT NOT NULL CHECK (task_type IN ('cleaning','inspection','maintenance','turndown')),
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','in_progress','completed','skipped')),
  priority      TEXT NOT NULL DEFAULT 'normal'
                  CHECK (priority IN ('low','normal','high','urgent')),
  assigned_to   INTEGER REFERENCES users(id),
  assigned_name TEXT,
  notes         TEXT,
  scheduled_at  TEXT,
  started_at    TEXT,
  completed_at  TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- SERVICE REQUESTS
CREATE TABLE IF NOT EXISTS service_requests (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id    INTEGER REFERENCES bookings(id),
  guest_id      INTEGER REFERENCES users(id),
  room_number   TEXT,
  category      TEXT NOT NULL,
  description   TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','in_progress','completed','cancelled')),
  priority      TEXT NOT NULL DEFAULT 'normal',
  assigned_to   INTEGER REFERENCES users(id),
  resolved_at   TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- STAFF
CREATE TABLE IF NOT EXISTS staff (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER UNIQUE REFERENCES users(id),
  employee_id   TEXT UNIQUE NOT NULL,
  department    TEXT NOT NULL,
  position      TEXT NOT NULL,
  shift         TEXT DEFAULT 'morning' CHECK (shift IN ('morning','afternoon','night')),
  rating        REAL DEFAULT 0,
  tasks_today   INTEGER DEFAULT 0,
  is_on_duty    INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- INVENTORY
CREATE TABLE IF NOT EXISTS inventory (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,
  sku           TEXT UNIQUE NOT NULL,
  quantity      INTEGER NOT NULL DEFAULT 0,
  min_quantity  INTEGER NOT NULL DEFAULT 5,
  unit          TEXT DEFAULT 'pcs',
  unit_cost     REAL DEFAULT 0,
  supplier      TEXT,
  location      TEXT,
  is_active     INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- POS ORDERS
CREATE TABLE IF NOT EXISTS pos_orders (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  order_ref       TEXT UNIQUE NOT NULL,
  booking_id      INTEGER REFERENCES bookings(id),
  room_number     TEXT,
  guest_name      TEXT,
  category        TEXT NOT NULL,
  items           TEXT NOT NULL DEFAULT '[]',
  subtotal        REAL NOT NULL DEFAULT 0,
  tax             REAL NOT NULL DEFAULT 0,
  total           REAL NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','preparing','ready','delivered','cancelled')),
  payment_status  TEXT NOT NULL DEFAULT 'unpaid',
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER REFERENCES users(id),
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  type          TEXT NOT NULL DEFAULT 'info'
                  CHECK (type IN ('info','success','warning','error','booking','housekeeping','access')),
  is_read       INTEGER NOT NULL DEFAULT 0,
  action_url    TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_ref   TEXT UNIQUE NOT NULL,
  booking_id    INTEGER REFERENCES bookings(id),
  guest_id      INTEGER REFERENCES users(id),
  amount        REAL NOT NULL,
  currency      TEXT NOT NULL DEFAULT 'NGN',
  method        TEXT NOT NULL,
  provider      TEXT,
  provider_ref  TEXT,
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','success','failed','refunded')),
  metadata      TEXT DEFAULT '{}',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- COUPONS
CREATE TABLE IF NOT EXISTS coupons (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  code            TEXT UNIQUE NOT NULL,
  description     TEXT,
  discount_type   TEXT NOT NULL DEFAULT 'percentage'
                    CHECK (discount_type IN ('percentage','fixed')),
  discount_value  REAL NOT NULL,
  min_amount      REAL DEFAULT 0,
  max_uses        INTEGER DEFAULT NULL,
  used_count      INTEGER DEFAULT 0,
  is_active       INTEGER DEFAULT 1,
  expires_at      TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id    INTEGER REFERENCES bookings(id),
  guest_id      INTEGER REFERENCES users(id),
  room_id       INTEGER REFERENCES rooms(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  is_published  INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── INDEXES ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_users_email       ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role        ON users(role);
CREATE INDEX IF NOT EXISTS idx_rooms_status      ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_type        ON rooms(type);
CREATE INDEX IF NOT EXISTS idx_keycards_uid      ON key_cards(card_uid);
CREATE INDEX IF NOT EXISTS idx_keycards_room     ON key_cards(room_id);
CREATE INDEX IF NOT EXISTS idx_keycards_status   ON key_cards(status);
CREATE INDEX IF NOT EXISTS idx_access_card       ON access_logs(key_card_id);
CREATE INDEX IF NOT EXISTS idx_access_room       ON access_logs(room_id);
CREATE INDEX IF NOT EXISTS idx_access_timestamp  ON access_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_bookings_guest    ON bookings(guest_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room     ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status   ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_checkin  ON bookings(check_in);
CREATE INDEX IF NOT EXISTS idx_notif_user        ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notif_read        ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_hk_room           ON housekeeping_tasks(room_id);
CREATE INDEX IF NOT EXISTS idx_hk_status         ON housekeeping_tasks(status);
CREATE INDEX IF NOT EXISTS idx_inventory_sku     ON inventory(sku);
CREATE INDEX IF NOT EXISTS idx_payments_booking  ON payments(booking_id);

-- ── SEED DATA (Demo) ─────────────────────────────────────────────────────────
INSERT OR IGNORE INTO rooms (room_number,type,floor,price_per_night,amenities,description,status) VALUES
  ('101','standard',1,150000,'["WiFi","TV","AC","Mini Bar"]','Cosy standard room with all essentials','available'),
  ('102','standard',1,150000,'["WiFi","TV","AC"]','Comfortable standard room','available'),
  ('103','standard',1,155000,'["WiFi","TV","AC","Safe"]','Standard room with in-room safe','cleaning'),
  ('201','deluxe',2,250000,'["WiFi","TV","AC","Balcony","Sea View"]','Deluxe room with sea-view balcony. Rates start at ₦250,000/night','available'),
  ('202','deluxe',2,250000,'["WiFi","TV","AC","Balcony"]','Deluxe room with private balcony','occupied'),
  ('203','deluxe',2,260000,'["WiFi","TV","AC","Jacuzzi"]','Studio Apartment with en-suite Jacuzzi','available'),
  ('301','suite',3,450000,'["WiFi","TV","AC","Jacuzzi","Living Room","Butler"]','Luxury suite with Jacuzzi & private lounge','available'),
  ('302','suite',3,460000,'["WiFi","TV","AC","Jacuzzi","Dining Area"]','Executive suite with private dining','reserved'),
  ('401','presidential',4,900000,'["WiFi","Pool","Butler","Jacuzzi","Sea View","Kitchen"]','Ultimate luxury presidential suite','available'),
  ('402','presidential',4,950000,'["WiFi","Pool","Butler","Jacuzzi","Home Cinema"]','Presidential suite with home cinema','maintenance');
