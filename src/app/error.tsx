"use client";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-primary-deep flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={40} className="text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-surface mb-3">
          Something Went Wrong
        </h1>
        <p className="text-text-soft mb-2 text-sm">
          {error.message || "An unexpected error occurred."}
        </p>
        {error.digest && (
          <p className="text-text-muted text-xs mb-8">
            Error ID: {error.digest}
          </p>
        )}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-dark text-primary-dark rounded-[1.5rem] transition-colors font-semibold shadow-card"
          >
            <RefreshCw size={16} /> Try Again
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 border-2 border-accent text-accent rounded-[1.5rem] hover:bg-[rgba(255,186,0,0.1)] transition-colors font-semibold"
          >
            <Home size={16} /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
