'use client';
import Link from 'next/link';

export default function LamaPage() {
  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-6">
      <div className="max-w-lg text-center space-y-6">
        <div className="text-6xl">🤖</div>
        <h1 className="text-3xl font-bold text-white">LAMA AI Assistant</h1>
        <p className="text-gray-400 text-lg">
          AI-powered hotel management assistant — coming soon.
        </p>
        <p className="text-gray-500 text-sm">
          LAMA will help with booking recommendations, guest communication,
          predictive maintenance, and revenue optimisation.
        </p>
        <div className="flex gap-3 justify-center pt-2">
          <Link href="/" className="bg-[#C9A96E] text-[#1a1a1a] px-6 py-3 rounded-xl font-semibold text-sm hover:bg-[#E8D5A3] transition-all">
            ← Back Home
          </Link>
          <Link href="/auth/login" className="border border-[rgba(201,169,110,0.3)] text-[#C9A96E] px-6 py-3 rounded-xl font-semibold text-sm hover:border-[#C9A96E] transition-all">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
