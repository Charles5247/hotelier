import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = `"The HOTELIER" <${process.env.SMTP_USER || 'noreply@thehotelier.com'}>`;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function sendBookingConfirmation(to: string, booking: any): Promise<void> {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `Booking Confirmed – Ref: ${booking.booking_ref}`,
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#1a1a1a;color:#fff;padding:40px;border-radius:8px;">
        <h1 style="color:#C9A96E;font-size:24px;">The HOTELIER</h1>
        <h2>Booking Confirmed ✓</h2>
        <p>Dear ${booking.guest_name},</p>
        <p>Your reservation has been confirmed.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;">
          <tr><td style="padding:8px;border-bottom:1px solid #333;color:#aaa;">Booking Ref</td><td style="padding:8px;border-bottom:1px solid #333;">${booking.booking_ref}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #333;color:#aaa;">Room</td><td style="padding:8px;border-bottom:1px solid #333;">${booking.room_number} (${booking.room_type})</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #333;color:#aaa;">Check-in</td><td style="padding:8px;border-bottom:1px solid #333;">${booking.check_in}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #333;color:#aaa;">Check-out</td><td style="padding:8px;border-bottom:1px solid #333;">${booking.check_out}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #333;color:#aaa;">Amount</td><td style="padding:8px;border-bottom:1px solid #333;">₦${Number(booking.amount).toLocaleString()}</td></tr>
        </table>
        <a href="${APP_URL}/booking/${booking.booking_ref}" style="display:inline-block;background:#C9A96E;color:#1a1a1a;padding:12px 24px;text-decoration:none;border-radius:4px;font-weight:bold;">View Booking</a>
        <p style="margin-top:30px;color:#666;font-size:12px;">© 2026 The HOTELIER. All rights reserved.</p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: 'Welcome to The HOTELIER',
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#1a1a1a;color:#fff;padding:40px;border-radius:8px;">
        <h1 style="color:#C9A96E;">The HOTELIER</h1>
        <h2>Welcome, ${name}!</h2>
        <p>Your account has been created. Experience unparalleled hospitality with The HOTELIER.</p>
        <a href="${APP_URL}/auth/login" style="display:inline-block;background:#C9A96E;color:#1a1a1a;padding:12px 24px;text-decoration:none;border-radius:4px;font-weight:bold;">Sign In Now</a>
        <p style="margin-top:30px;color:#666;font-size:12px;">© 2026 The HOTELIER. All rights reserved.</p>
      </div>
    `,
  });
}

export async function sendPasswordReset(to: string, token: string): Promise<void> {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: 'Reset Your Password – The HOTELIER',
    html: `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#1a1a1a;color:#fff;padding:40px;border-radius:8px;">
        <h1 style="color:#C9A96E;">The HOTELIER</h1>
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password. This link expires in 1 hour.</p>
        <a href="${APP_URL}/auth/reset-password?token=${token}" style="display:inline-block;background:#C9A96E;color:#1a1a1a;padding:12px 24px;text-decoration:none;border-radius:4px;font-weight:bold;">Reset Password</a>
        <p style="margin-top:20px;color:#aaa;font-size:12px;">If you did not request this, please ignore this email.</p>
        <p style="margin-top:30px;color:#666;font-size:12px;">© 2026 The HOTELIER. All rights reserved.</p>
      </div>
    `,
  });
}
