import { getDb } from "./db";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

async function seed() {
  const db = getDb();
  console.log("🌱 Seeding database...");

  const adminHash = await bcrypt.hash("admin123", 10);
  const staffHash = await bcrypt.hash("staff123", 10);
  const guestHash = await bcrypt.hash("guest123", 10);

  // Users - generate uids explicitly
  db.exec(`DELETE FROM users;`);

  const adminUid = uuidv4().slice(0, 12);
  const staffUid = uuidv4().slice(0, 12);
  const guestUid = uuidv4().slice(0, 12);

  db.prepare(
    `INSERT OR IGNORE INTO users (uid, name, email, phone, password, role, referral_code, is_verified, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    adminUid,
    "Super Admin",
    "admin@thehotelier.com",
    "+2348000000001",
    adminHash,
    "admin",
    "ADMIN001",
    1,
    1,
  );

  db.prepare(
    `INSERT OR IGNORE INTO users (uid, name, email, phone, password, role, referral_code, is_verified, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    staffUid,
    "Front Desk",
    "staff@thehotelier.com",
    "+2348000000002",
    staffHash,
    "staff",
    "STAFF001",
    1,
    1,
  );

  db.prepare(
    `INSERT OR IGNORE INTO users (uid, name, email, phone, password, role, referral_code, is_verified, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    guestUid,
    "John Guest",
    "guest@thehotelier.com",
    "+2348000000003",
    guestHash,
    "guest",
    "GUEST001",
    1,
    1,
  );

  // Rooms
  db.exec(`DELETE FROM rooms;`);
  const roomInsert = db.prepare(
    `INSERT OR IGNORE INTO rooms (room_number,type,floor,status,price_per_night,max_occupancy,amenities,description) VALUES (?,?,?,?,?,?,?,?)`,
  );
  const rooms = [
    [
      "101",
      "standard",
      1,
      "available",
      25000,
      2,
      '["WiFi","TV","AC","Mini Bar"]',
      "Cozy standard room with garden view",
    ],
    [
      "102",
      "standard",
      1,
      "available",
      25000,
      2,
      '["WiFi","TV","AC"]',
      "Comfortable standard room",
    ],
    [
      "103",
      "standard",
      1,
      "occupied",
      25000,
      2,
      '["WiFi","TV","AC","Safe"]',
      "Standard room with pool view",
    ],
    [
      "201",
      "deluxe",
      2,
      "available",
      45000,
      3,
      '["WiFi","TV","AC","Mini Bar","Bathtub","Balcony"]',
      "Spacious deluxe room with city view",
    ],
    [
      "202",
      "deluxe",
      2,
      "cleaning",
      45000,
      3,
      '["WiFi","TV","AC","Mini Bar","Bathtub"]',
      "Elegant deluxe room",
    ],
    [
      "301",
      "suite",
      3,
      "available",
      85000,
      4,
      '["WiFi","TV","AC","Mini Bar","Bathtub","Living Room","Kitchen","Balcony"]',
      "Luxurious suite with panoramic view",
    ],
    [
      "302",
      "suite",
      3,
      "reserved",
      85000,
      4,
      '["WiFi","TV","AC","Mini Bar","Bathtub","Living Room"]',
      "Premium suite",
    ],
    [
      "401",
      "presidential",
      4,
      "available",
      150000,
      6,
      '["WiFi","TV","AC","Mini Bar","Bathtub","Living Room","Kitchen","Private Pool","Butler Service"]',
      "Presidential suite – the pinnacle of luxury",
    ],
  ];
  const insertMany = db.transaction(() => {
    rooms.forEach((r) => roomInsert.run(...r));
  });
  insertMany();

  // Key Cards
  db.exec(`DELETE FROM key_cards;`);
  db.prepare(
    `INSERT OR IGNORE INTO key_cards (card_uid,type,status,assigned_to,room_id,room_number) VALUES
    ('CARD-MASTER-001','master','active','Super Admin',NULL,NULL),
    ('CARD-STAFF-001','staff','active','Front Desk',NULL,NULL),
    ('CARD-GUEST-101','guest','active','John Guest',3,'101')
  `,
  ).run();

  // Bookings
  db.exec(`DELETE FROM bookings;`);
  db.prepare(
    `INSERT OR IGNORE INTO bookings (booking_ref,guest_id,guest_name,guest_email,guest_phone,room_id,room_number,room_type,check_in,check_out,nights,guests,amount,status,payment_status) VALUES
    ('HTL-2025-0001',3,'John Guest','guest@thehotelier.com','+2348000000003',3,'103','standard','2025-05-01','2025-05-04',3,1,75000,'checked_in','paid'),
    ('HTL-2025-0002',3,'John Guest','guest@thehotelier.com','+2348000000003',4,'201','deluxe','2025-05-10','2025-05-13',3,2,135000,'confirmed','paid'),
    ('HTL-2025-0003',3,'Jane Doe','jane@example.com','+2348111111111',5,'202','deluxe','2025-05-05','2025-05-07',2,2,90000,'confirmed','unpaid')
  `,
  ).run();

  // Housekeeping Tasks
  db.exec(`DELETE FROM housekeeping_tasks;`);
  db.prepare(
    `INSERT OR IGNORE INTO housekeeping_tasks (room_id,room_number,task_type,status,priority,assigned_to,assigned_name) VALUES
    (1,'101','cleaning','pending','normal',2,'Front Desk'),
    (2,'102','inspection','completed','normal',2,'Front Desk'),
    (5,'202','cleaning','in_progress','high',2,'Front Desk'),
    (3,'103','turndown','pending','low',2,'Front Desk')
  `,
  ).run();

  // Inventory
  db.exec(`DELETE FROM inventory;`);
  db.prepare(
    `INSERT OR IGNORE INTO inventory (name,category,sku,quantity,min_quantity,unit,unit_cost,supplier) VALUES
    ('Bath Towels','Linen','LIN-001',150,30,'pcs',2500,'Lagos Linen Co.'),
    ('Bed Sheets (King)','Linen','LIN-002',80,20,'pcs',5000,'Lagos Linen Co.'),
    ('Shampoo (50ml)','Toiletries','TOI-001',500,100,'pcs',350,'Unilever NG'),
    ('Soap Bar','Toiletries','TOI-002',400,80,'pcs',200,'Unilever NG'),
    ('Bottled Water (50cl)','F&B','FNB-001',1000,200,'pcs',150,'Nestle NG'),
    ('Toilet Paper','Toiletries','TOI-003',800,150,'rolls',120,'Local Supplier'),
    ('Coffee Sachets','F&B','FNB-002',300,60,'pcs',250,'Nescafe NG'),
    ('Room Spray','Housekeeping','HSK-001',50,10,'bottles',1800,'Aromatic Ltd')
  `,
  ).run();

  // Notifications
  db.prepare(
    `INSERT OR IGNORE INTO notifications (user_id,title,message,type) VALUES
    (1,'New Booking','HTL-2025-0001 has been confirmed','booking'),
    (2,'Housekeeping Task','Room 202 needs urgent cleaning','housekeeping'),
    (3,'Welcome!','Welcome to The HOTELIER. Enjoy your stay!','info'),
    (1,'Low Stock Alert','Bath towels running low (15 remaining)','warning')
  `,
  ).run();

  // Coupons
  db.prepare(
    `INSERT OR IGNORE INTO coupons (code,description,discount_type,discount_value,min_amount,max_uses,is_active) VALUES
    ('WELCOME10','Welcome discount 10%','percentage',10,20000,100,1),
    ('SUITE20','Suite special 20% off','percentage',20,80000,50,1),
    ('FLAT5000','Flat ₦5,000 off any booking','fixed',5000,30000,200,1)
  `,
  ).run();

  console.log("✅ Database seeded successfully!");
  console.log("   Admin: admin@thehotelier.com / admin123");
  console.log("   Staff: staff@thehotelier.com / staff123");
  console.log("   Guest: guest@thehotelier.com / guest123");
}

seed().catch(console.error);
