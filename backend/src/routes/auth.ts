import { Router, Request, Response } from "express";
import { getDb } from "../lib/db";
import {
  signToken,
  hashPassword,
  comparePassword,
  authenticate,
} from "../auth";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = "guest",
      referral_code,
    } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Name, email and password are required",
        });
    }
    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);
    if (existing)
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });

    // Hash password with proper error handling
    let hashed: string;
    try {
      hashed = await hashPassword(password);
    } catch (hashErr) {
      console.error("Password hash error:", hashErr);
      return res
        .status(500)
        .json({ success: false, message: "Failed to process password" });
    }

    // Generate unique referral code and uid
    const myCode = uuidv4().slice(0, 8).toUpperCase();
    const uid = uuidv4().slice(0, 12).toLowerCase();

    // Validate referral
    let referredBy: string | null = null;
    if (referral_code) {
      const ref = db
        .prepare("SELECT referral_code FROM users WHERE referral_code = ?")
        .get(referral_code);
      if (ref) referredBy = referral_code;
    }

    // Insert with explicit uid
    const result = db
      .prepare(
        `
      INSERT INTO users (uid, name, email, phone, password, role, referral_code, referred_by, is_active, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0)
    `,
      )
      .run(uid, name, email, phone || null, hashed, role, myCode, referredBy);

    const user: any = db
      .prepare(
        "SELECT id, uid, name, email, phone, role, avatar, referral_code FROM users WHERE id = ?",
      )
      .get(result.lastInsertRowid);
    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return res.status(201).json({ success: true, token, user });
  } catch (err: any) {
    console.error("Register error:", err);
    return res
      .status(500)
      .json({
        success: false,
        message: "Registration failed: " + (err.message || "Unknown error"),
      });
  }
});

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }
    const db = getDb();
    const user: any = db
      .prepare("SELECT * FROM users WHERE email = ? AND is_active = 1")
      .get(email);
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });

    let passwordValid = false;
    try {
      passwordValid = await comparePassword(password, user.password);
    } catch (compareErr) {
      console.error("Password comparison error:", compareErr);
      return res
        .status(500)
        .json({ success: false, message: "Authentication service error" });
    }

    if (!passwordValid)
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });

    db.prepare(
      'UPDATE users SET updated_at = datetime("now") WHERE id = ?',
    ).run(user.id);

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
    const { password: _pw, ...safeUser } = user;
    return res.json({ success: true, token, user: safeUser });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Login failed" });
  }
});

// GET /api/auth/me
router.get("/me", authenticate, (req: Request, res: Response) => {
  const user = (req as any).user;
  const db = getDb();
  const found: any = db
    .prepare(
      "SELECT id, uid, name, email, phone, role, avatar, referral_code, is_verified, created_at FROM users WHERE id = ?",
    )
    .get(user.id);
  if (!found)
    return res.status(404).json({ success: false, message: "User not found" });
  return res.json({ success: true, user: found });
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
  res.json({ success: true, message: "Logged out successfully" });
});

// PATCH /api/auth/profile
router.patch("/profile", authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { name, phone, avatar } = req.body;
  const db = getDb();
  db.prepare(
    'UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), avatar=COALESCE(?,avatar), updated_at=datetime("now") WHERE id=?',
  ).run(name || null, phone || null, avatar || null, user.id);
  const updated: any = db
    .prepare(
      "SELECT id, uid, name, email, phone, role, avatar, referral_code, is_verified FROM users WHERE id=?",
    )
    .get(user.id);
  return res.json({ success: true, user: updated });
});

// POST /api/auth/change-password
router.post(
  "/change-password",
  authenticate,
  async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res
        .status(400)
        .json({ success: false, message: "Both passwords required" });
    }
    const db = getDb();
    const found: any = db
      .prepare("SELECT password FROM users WHERE id=?")
      .get(user.id);
    const valid = await comparePassword(current_password, found.password);
    if (!valid)
      return res
        .status(401)
        .json({ success: false, message: "Current password incorrect" });
    const hashed = await hashPassword(new_password);
    db.prepare(
      'UPDATE users SET password=?, updated_at=datetime("now") WHERE id=?',
    ).run(hashed, user.id);
    return res.json({ success: true, message: "Password updated" });
  },
);

export default router;
