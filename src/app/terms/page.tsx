"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FileText, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content: `By accessing or using The Hotelier platform ("Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our Service. We reserve the right to modify these terms at any time, and such modifications shall be effective immediately upon posting.`,
  },
  {
    title: "2. Description of Service",
    content: `The Hotelier provides a comprehensive hotel management platform including room booking, guest management, staff coordination, third-party vendor services, and payment processing. The Service is provided "as is" and we reserve the right to modify, suspend, or discontinue any aspect of the Service at any time.`,
  },
  {
    title: "3. User Accounts & Registration",
    content: `You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account. Users must be at least 18 years of age to create an account.`,
  },
  {
    title: "4. Booking & Reservations",
    content: `All room bookings are subject to availability and confirmation. Prices are displayed in Nigerian Naira (NGN) unless otherwise stated. Bookings are only confirmed upon receipt of full or partial payment as specified. We reserve the right to cancel bookings that violate our policies. Check-in is at 2:00 PM and check-out is at 12:00 PM unless otherwise agreed.`,
  },
  {
    title: "5. Cancellation & Refund Policy",
    content: `Cancellations made 48 hours before check-in: Full refund. Cancellations made 24–48 hours before: 50% refund. Cancellations made less than 24 hours before: No refund. No-shows: No refund. Refunds are processed within 5–7 business days to the original payment method. Special event bookings may have different cancellation policies.`,
  },
  {
    title: "6. Payment Terms",
    content: `All payments must be made in full before or at check-in unless a pre-approved credit arrangement exists. We accept major debit/credit cards, bank transfers, and USSD payments. All transactions are secured with 256-bit SSL encryption. We are not liable for payment processing failures caused by third-party payment providers.`,
  },
  {
    title: "7. Vendor Services",
    content: `Third-party vendors provide ancillary hotel services and amenities. The Hotelier does not endorse or guarantee the quality of vendor services or goods. Vendors are responsible for accurate descriptions, pricing, and fulfillment. Disputes between guests and vendors should first be resolved directly; we may intervene as a mediator upon request.`,
  },
  {
    title: "8. Privacy & Data Protection",
    content: `We collect and process personal data in accordance with our Privacy Policy and the Nigeria Data Protection Regulation (NDPR). By using our Service, you consent to the collection and processing of your data as described in our Privacy Policy. We implement appropriate technical and organizational measures to protect your data.`,
  },
  {
    title: "9. KYC & Identity Verification",
    content: `Certain features require identity verification (KYC). You agree to provide accurate and genuine identification documents. Providing false documents is a violation of these terms and may result in immediate account suspension and referral to appropriate authorities. KYC data is stored securely and used only for verification purposes.`,
  },
  {
    title: "10. Prohibited Activities",
    content: `Users may not: use the Service for illegal purposes; provide false information; interfere with the Service's operation; attempt to gain unauthorized access; harass or harm other users; use automated tools to scrape or interact with the Service; resell or sublicense access to the Service without authorization.`,
  },
  {
    title: "11. Intellectual Property",
    content: `All content on The Hotelier platform, including but not limited to text, graphics, logos, images, and software, is the property of The Hotelier or its content suppliers and is protected by Nigerian and international intellectual property laws. Unauthorized use of any materials is prohibited.`,
  },
  {
    title: "12. Limitation of Liability",
    content: `To the maximum extent permitted by law, The Hotelier shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. Our total liability for any claim shall not exceed the amount paid by you for the Service in the three months preceding the claim.`,
  },
  {
    title: "13. Governing Law",
    content: `These Terms shall be governed by and construed in accordance with the laws of the Federal Republic of Nigeria. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts of Lagos State, Nigeria.`,
  },
  {
    title: "14. Contact Information",
    content: `For questions about these Terms of Service, please contact us at: legal@thehotelier.com | +234 800 468 3543 | 14 Hotel Close, Victoria Island, Lagos, Nigeria.`,
  },
];

export default function TermsPage() {
  const [openSection, setOpenSection] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white">Terms of Service</h1>
            <p className="text-xs text-gray-500">Last updated: January 2025</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Intro Card */}
        <div className="bg-amber-900/20 border border-amber-700/30 rounded-2xl p-6 mb-8 flex gap-4">
          <div className="w-12 h-12 bg-amber-900/40 rounded-xl flex items-center justify-center shrink-0">
            <FileText size={24} className="text-amber-400" />
          </div>
          <div>
            <h2 className="text-white font-semibold mb-1">
              Please Read Carefully
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              These Terms of Service govern your use of The Hotelier platform.
              By creating an account or using our services, you agree to these
              terms. If you have any questions, please contact our legal team
              before proceeding.
            </p>
          </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-2">
          {SECTIONS.map((section, i) => (
            <div
              key={i}
              className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenSection(openSection === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/50 transition-colors"
              >
                <span
                  className={`font-medium text-sm ${openSection === i ? "text-amber-400" : "text-white"}`}
                >
                  {section.title}
                </span>
                {openSection === i ? (
                  <ChevronUp
                    size={16}
                    className="text-amber-400 shrink-0 ml-3"
                  />
                ) : (
                  <ChevronDown
                    size={16}
                    className="text-gray-400 shrink-0 ml-3"
                  />
                )}
              </button>
              {openSection === i && (
                <div className="px-5 pb-5">
                  <div className="border-t border-gray-700/50 pt-4">
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-gray-500 text-sm">
          <p>© 2025 The Hotelier. All rights reserved.</p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <Link
              href="/verification"
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/auth/register"
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              Create Account
            </Link>
            <Link
              href="/"
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
