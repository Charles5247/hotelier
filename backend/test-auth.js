// Quick test of auth setup
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Create data directory
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
const db = new Database(path.join(dataDir, "hotelier.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

console.log("✓ Database initialized");

// Check users table
try {
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='users'",
    )
    .all();
  if (tables.length > 0) {
    console.log("✓ Users table exists");

    // Check table schema
    const schema = db.prepare("PRAGMA table_info(users)").all();
    console.log("✓ Table schema:");
    schema.forEach((col) => {
      console.log(
        `  - ${col.name} (${col.type}) ${col.notnull ? "NOT NULL" : "nullable"}`,
      );
    });
  } else {
    console.log("✗ Users table does not exist");
  }
} catch (err) {
  console.error("✗ Error checking users table:", err.message);
}

// Try inserting a test user
try {
  const { v4: uuidv4 } = require("uuid");
  const bcrypt = require("bcryptjs");

  console.log("\nTesting user insertion...");

  // Generate uid
  const uid = uuidv4().slice(0, 12).toLowerCase();
  const myCode = uuidv4().slice(0, 8).toUpperCase();

  // Hash password synchronously
  const hashed = bcrypt.hashSync("test123", 12);

  // Insert user
  const result = db
    .prepare(
      `
    INSERT INTO users (uid, name, email, phone, password, role, referral_code, is_active, is_verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
  `,
    )
    .run(
      uid,
      "Test User",
      "test@example.com",
      "+234800000000",
      hashed,
      "guest",
      myCode,
    );

  console.log("✓ User inserted successfully");
  console.log(`  ID: ${result.lastInsertRowid}`);

  // Retrieve user
  const user = db
    .prepare(
      "SELECT id, uid, name, email, role, referral_code FROM users WHERE id = ?",
    )
    .get(result.lastInsertRowid);
  if (user) {
    console.log("✓ User retrieved successfully:");
    console.log(`  ${JSON.stringify(user, null, 2)}`);
  }

  // Clean up test user
  db.prepare("DELETE FROM users WHERE email = ?").run("test@example.com");
  console.log("✓ Test user cleaned up");
} catch (err) {
  console.error("✗ Error during user insertion test:", err.message);
  console.error(err.stack);
}

db.close();
console.log("\n✓ All tests completed");
