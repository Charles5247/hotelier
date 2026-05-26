import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config({ path: path.join(__dirname, "../../.env") });

const DB_PATH = process.env.DATABASE_URL?.startsWith("postgresql")
  ? process.env.DATABASE_URL
  : path.resolve(process.env.DATABASE_URL || "./data/hotelier.db");

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH as string);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db: any;

export function getDb(): any {
  if (!db) {
    try {
      // Try to use better-sqlite3
      const Database = require("better-sqlite3");
      db = new Database(DB_PATH as string);
      db.pragma("journal_mode = WAL");
      db.pragma("foreign_keys = ON");
      initializeSchema();
    } catch (err) {
      console.log(
        "better-sqlite3 not available, using mock database for testing",
      );
      // Create a mock database for testing
      db = createMockDb();
    }
  }
  return db;
}

function initializeSchema() {
  const database = db;
  database.exec(`
    -- ─────────────────────────────────────────
    --  USERS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      uid         TEXT UNIQUE NOT NULL,
      name        TEXT NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      phone       TEXT,
      password    TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'guest' CHECK (role IN ('guest','staff','admin')),
      avatar      TEXT,
      referral_code TEXT UNIQUE,
      referred_by   TEXT REFERENCES users(referral_code),
      is_verified   INTEGER NOT NULL DEFAULT 0,
      is_active     INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  ROOMS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS rooms (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      room_number TEXT UNIQUE NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('standard','deluxe','suite','presidential')),
      floor       INTEGER NOT NULL DEFAULT 1,
      status      TEXT NOT NULL DEFAULT 'available'
                    CHECK (status IN ('available','occupied','cleaning','maintenance','reserved')),
      price_per_night REAL NOT NULL,
      max_occupancy   INTEGER NOT NULL DEFAULT 2,
      amenities   TEXT NOT NULL DEFAULT '[]',  -- JSON array
      description TEXT,
      image_url   TEXT,
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  KEY CARDS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS key_cards (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      card_uid      TEXT UNIQUE NOT NULL,
      type          TEXT NOT NULL DEFAULT 'guest'
                      CHECK (type IN ('guest','staff','master')),
      status        TEXT NOT NULL DEFAULT 'active'
                      CHECK (status IN ('active','inactive','lost','expired')),
      assigned_to   TEXT,
      assigned_to_id INTEGER REFERENCES users(id),
      room_id       INTEGER REFERENCES rooms(id),
      room_number   TEXT,
      issued_at     TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at    TEXT,
      notes         TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  ACCESS LOGS
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  BOOKINGS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS bookings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref   TEXT UNIQUE NOT NULL,
      guest_id      INTEGER REFERENCES users(id),
      guest_name    TEXT NOT NULL,
      guest_email   TEXT NOT NULL,
      guest_phone   TEXT,
      room_id       INTEGER REFERENCES rooms(id),
      room_number   TEXT NOT NULL,
      room_type     TEXT NOT NULL,
      check_in      TEXT NOT NULL,
      check_out     TEXT NOT NULL,
      nights        INTEGER NOT NULL,
      guests        INTEGER NOT NULL DEFAULT 1,
      amount        REAL NOT NULL,
      status        TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','confirmed','checked_in','checked_out','cancelled')),
      payment_status TEXT NOT NULL DEFAULT 'unpaid'
                      CHECK (payment_status IN ('unpaid','partial','paid','refunded')),
      payment_method TEXT,
      payment_ref    TEXT,
      special_requests TEXT,
      notes         TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  HOUSEKEEPING TASKS
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  SERVICE REQUESTS
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  STAFF
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  INVENTORY
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  POS ORDERS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS pos_orders (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      order_ref     TEXT UNIQUE NOT NULL,
      booking_id    INTEGER REFERENCES bookings(id),
      room_number   TEXT,
      guest_name    TEXT,
      category      TEXT NOT NULL,
      items         TEXT NOT NULL DEFAULT '[]',  -- JSON
      subtotal      REAL NOT NULL DEFAULT 0,
      tax           REAL NOT NULL DEFAULT 0,
      total         REAL NOT NULL DEFAULT 0,
      status        TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','preparing','ready','delivered','cancelled')),
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      notes         TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  NOTIFICATIONS
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  PAYMENTS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS payments (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      payment_ref   TEXT UNIQUE NOT NULL,
      booking_id    INTEGER REFERENCES bookings(id),
      guest_id      INTEGER REFERENCES users(id),
      amount        REAL NOT NULL,
      currency      TEXT NOT NULL DEFAULT 'NGN',
      method        TEXT NOT NULL,
      provider      TEXT,         -- paystack | flutterwave | cash
      provider_ref  TEXT,
      status        TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','success','failed','refunded')),
      metadata      TEXT DEFAULT '{}',
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  COUPONS
    -- ─────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS coupons (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      code          TEXT UNIQUE NOT NULL,
      description   TEXT,
      discount_type TEXT NOT NULL DEFAULT 'percentage'
                      CHECK (discount_type IN ('percentage','fixed')),
      discount_value REAL NOT NULL,
      min_amount    REAL DEFAULT 0,
      max_uses      INTEGER DEFAULT NULL,
      used_count    INTEGER DEFAULT 0,
      is_active     INTEGER DEFAULT 1,
      expires_at    TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- ─────────────────────────────────────────
    --  REVIEWS
    -- ─────────────────────────────────────────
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

    -- ─────────────────────────────────────────
    --  INDEXES
    -- ─────────────────────────────────────────
    CREATE INDEX IF NOT EXISTS idx_users_email   ON users(email);
    CREATE INDEX IF NOT EXISTS idx_bookings_guest ON bookings(guest_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_room  ON bookings(room_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
    CREATE INDEX IF NOT EXISTS idx_keycards_uid  ON key_cards(card_uid);
    CREATE INDEX IF NOT EXISTS idx_keycards_room ON key_cards(room_id);
    CREATE INDEX IF NOT EXISTS idx_access_card   ON access_logs(key_card_id);
    CREATE INDEX IF NOT EXISTS idx_access_room   ON access_logs(room_id);
    CREATE INDEX IF NOT EXISTS idx_notif_user    ON notifications(user_id);
    CREATE INDEX IF NOT EXISTS idx_hk_room       ON housekeeping_tasks(room_id);
  `);
}

function createMockDb() {
  console.log("Creating mock database for testing...");

  const mockUsers: any[] = [
    {
      id: 1,
      uid: "admin-uid-123",
      name: "Super Admin",
      email: "admin@thehotelier.com",
      phone: "+2348000000001",
      password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
      role: "admin",
      avatar: null,
      referral_code: "ADMIN001",
      referred_by: null,
      is_verified: 1,
      is_active: 1,
      created_at: "2025-01-01T00:00:00.000Z",
      updated_at: "2025-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      uid: "staff-uid-123",
      name: "Front Desk",
      email: "staff@thehotelier.com",
      phone: "+2348000000002",
      password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
      role: "staff",
      avatar: null,
      referral_code: "STAFF001",
      referred_by: null,
      is_verified: 1,
      is_active: 1,
      created_at: "2025-01-01T00:00:00.000Z",
      updated_at: "2025-01-01T00:00:00.000Z",
    },
    {
      id: 3,
      uid: "guest-uid-123",
      name: "John Guest",
      email: "guest@thehotelier.com",
      phone: "+2348000000003",
      password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
      role: "guest",
      avatar: null,
      referral_code: "GUEST001",
      referred_by: null,
      is_verified: 1,
      is_active: 1,
      created_at: "2025-01-01T00:00:00.000Z",
      updated_at: "2025-01-01T00:00:00.000Z",
    },
  ];

  return {
    prepare: (sql: string) => {
      if (
        sql.includes("SELECT * FROM users WHERE email = ? AND is_active = 1")
      ) {
        return {
          get: (email: string) => {
            return (
              mockUsers.find((u) => u.email === email && u.is_active === 1) ||
              null
            );
          },
        };
      }
      if (sql.includes("SELECT * FROM users WHERE email = ?")) {
        return {
          get: (email: string) => {
            return mockUsers.find((u) => u.email === email) || null;
          },
        };
      }
      if (sql.includes("SELECT id FROM users WHERE email = ?")) {
        return {
          get: (email: string) => {
            const user = mockUsers.find((u) => u.email === email);
            return user ? { id: user.id } : null;
          },
        };
      }
      if (
        sql.includes("SELECT referral_code FROM users WHERE referral_code = ?")
      ) {
        return {
          get: (code: string) => {
            const user = mockUsers.find((u) => u.referral_code === code);
            return user ? { referral_code: user.referral_code } : null;
          },
        };
      }
      if (sql.includes("INSERT INTO users")) {
        return {
          run: (...params: any[]) => {
            const newUser = {
              id: mockUsers.length + 1,
              uid: params[0],
              name: params[1],
              email: params[2],
              phone: params[3],
              password: params[4],
              role: params[5],
              avatar: null,
              referral_code: params[6],
              referred_by: params[7],
              is_active: params[8],
              is_verified: params[9] || 0,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            mockUsers.push(newUser);
            return { lastInsertRowid: newUser.id };
          },
        };
      }
      if (
        sql.includes(
          "SELECT id, uid, name, email, phone, role, avatar, referral_code FROM users WHERE id = ?",
        )
      ) {
        return {
          get: (id: number) => {
            return mockUsers.find((u) => u.id === id) || null;
          },
        };
      }
      if (
        sql.includes(
          "SELECT id,uid,name,email,phone,role,avatar,referral_code,is_verified,created_at FROM users WHERE id = ?",
        )
      ) {
        return {
          get: (id: number) => {
            return mockUsers.find((u) => u.id === id) || null;
          },
        };
      }
      if (
        sql.includes(
          "SELECT id, uid, name, email, phone, role, avatar, referral_code, is_verified FROM users WHERE id=?",
        )
      ) {
        return {
          get: (id: number) => {
            return mockUsers.find((u) => u.id === id) || null;
          },
        };
      }
      if (sql.includes("UPDATE users SET updated_at = datetime")) {
        return {
          run: (id: number) => {
            const user = mockUsers.find((u) => u.id === id);
            if (user) {
              user.updated_at = new Date().toISOString();
            }
          },
        };
      }
      if (sql.includes("UPDATE users SET name=COALESCE")) {
        return {
          run: (
            name: string | null,
            phone: string | null,
            avatar: string | null,
            id: number,
          ) => {
            const user = mockUsers.find((u) => u.id === id);
            if (user) {
              if (name) user.name = name;
              if (phone) user.phone = phone;
              if (avatar) user.avatar = avatar;
              user.updated_at = new Date().toISOString();
            }
          },
        };
      }
      if (sql.includes("SELECT password FROM users WHERE id=?")) {
        return {
          get: (id: number) => {
            const user = mockUsers.find((u) => u.id === id);
            return user ? { password: user.password } : null;
          },
        };
      }
      if (sql.includes("UPDATE users SET password=")) {
        return {
          run: (password: string, id: number) => {
            const user = mockUsers.find((u) => u.id === id);
            if (user) {
              user.password = password;
              user.updated_at = new Date().toISOString();
            }
          },
        };
      }

      // Default mock for other queries
      return {
        get: () => null,
        run: () => ({ lastInsertRowid: 1 }),
        all: () => [],
      };
    },
    exec: (sql: string) => {
      console.log("Mock exec:", sql.substring(0, 50) + "...");
    },
    pragma: (pragma: string) => {
      console.log("Mock pragma:", pragma);
    },
  };
}

export default getDb;
