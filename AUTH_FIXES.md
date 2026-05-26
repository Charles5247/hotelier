# HOTELIER - Authentication & Setup Fixes

## Issues Fixed ✓

### 1. **UID Generation Bug**

- **Problem**: Database DEFAULT value `(lower(hex(randomblob(8))))` doesn't work with better-sqlite3
- **Solution**: Generate UID explicitly in application code using UUID library
- **Files Updated**: `backend/src/routes/auth.ts`, `backend/src/lib/db.ts`

### 2. **Registration Failure**

- **Problem**: Registration endpoint had incomplete error handling and didn't return all user fields
- **Solution**:
  - Added explicit error messages with details
  - Ensured password hashing errors are caught properly
  - Added `phone` and `avatar` fields to all user responses
  - Generate both `uid` and `referral_code` explicitly

### 3. **Login Issues**

- **Problem**: Error messages were too generic ("Invalid credentials" for all cases)
- **Solution**: Improved error handling with better error messages and added proper async/await for password comparison

### 4. **Database Schema**

- **Problem**: uid had unreliable DEFAULT value in schema
- **Solution**: Removed DEFAULT, uid is now generated in application code
- **Files Updated**: `DATABASE_SCHEMA.sql`, `backend/src/lib/db.ts`

### 5. **Seed Data**

- **Problem**: Seed script wasn't generating UIDs properly for demo users
- **Solution**: Updated `backend/src/lib/seed.ts` to use uuid library for all users

---

## Setup Instructions

### Step 1: Backend Setup

```bash
cd hotelier/backend
# Verify Node version
node --version  # Should be v20+

# Install dependencies (if not already done)
npm install

# Seed database with demo users
npm run db:seed

# Start backend development server
npm run dev
```

### Step 2: Frontend Setup

```bash
cd ..
# Install dependencies (if not already done)
npm install

# Ensure .env.local is configured
# Should contain:
# NEXT_PUBLIC_API_URL=http://localhost:5000
# NEXT_PUBLIC_APP_NAME=The HOTELIER
# NEXT_PUBLIC_APP_URL=http://localhost:3000

# Start frontend
npm run dev
```

### Step 3: Test Login

Use the demo credentials:

- **Admin**: admin@thehotelier.com / admin123
- **Staff**: staff@thehotelier.com / staff123
- **Guest**: guest@thehotelier.com / guest123

### Step 4: Test Registration

1. Go to http://localhost:3000/auth/register?role=guest
2. Fill in form with new credentials
3. Should redirect to guest dashboard after successful registration

---

## Troubleshooting

### Issue: "PowerShell execution policy" error when running npm commands

**Solution**:
Use cmd.exe instead of PowerShell, or run from bash if available:

```bash
# Using cmd.exe:
cmd /c npm run dev

# Or from the directory:
cd hotelier/backend
cmd /c npm run dev
```

### Issue: better-sqlite3 build errors

**Solution**:
The binary module might need rebuilding for your Node version:

```bash
cd backend
# Remove cached builds
rmdir /s node_modules/better-sqlite3

# Reinstall with build
npm install better-sqlite3 --build-from-source
```

### Issue: Database locked or SQLITE_CANTOPEN errors

**Solution**:

1. Close any existing database connections
2. Delete the `backend/data/hotelier.db` file
3. Re-seed: `npm run db:seed`

### Issue: "Registration failed: Unknown error" message

**Solution**:

1. Check backend console for detailed error logs
2. Common causes:
   - Email already registered
   - Password too short (minimum 6 characters)
   - Backend not running
   - CORS policy issue

---

## API Endpoints Tested

### Register

```
POST /api/auth/register
Body: {
  name: string,
  email: string,
  phone?: string,
  password: string (min 6 chars),
  role: 'guest' | 'staff' | 'admin',
  referral_code?: string
}
Response: {
  success: boolean,
  token: string,
  user: {
    id: number,
    uid: string,
    name: string,
    email: string,
    phone?: string,
    role: string,
    avatar?: string,
    referral_code: string
  }
}
```

### Login

```
POST /api/auth/login
Body: {
  email: string,
  password: string
}
Response: {
  success: boolean,
  token: string,
  user: { ...user fields... }
}
```

---

## Quick Start (Docker)

If you have Docker installed:

```bash
cd hotelier
docker-compose up --build

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

---

## Demo Accounts Created After Seed

1. **Admin User**
   - Email: admin@thehotelier.com
   - Password: admin123
   - Referral Code: ADMIN001

2. **Staff User**
   - Email: staff@thehotelier.com
   - Password: staff123
   - Referral Code: STAFF001

3. **Guest User**
   - Email: guest@thehotelier.com
   - Password: guest123
   - Referral Code: GUEST001

---

## What Changed in the Code

### `/backend/src/routes/auth.ts`

- ✓ Generate `uid` explicitly using `uuidv4()`
- ✓ Include `phone` and `avatar` in all user responses
- ✓ Better error handling in registration
- ✓ Proper error messages for login failures

### `/backend/src/lib/db.ts`

- ✓ Removed unreliable DEFAULT value from `uid` column
- ✓ Made `uid` NOT NULL but generated in app code

### `/backend/src/lib/seed.ts`

- ✓ Generate UIDs for demo users using `uuidv4()`
- ✓ Use parameterized queries for security

### `/DATABASE_SCHEMA.sql`

- ✓ Updated `uid` column definition to match new approach
