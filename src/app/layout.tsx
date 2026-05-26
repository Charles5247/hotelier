import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The HOTELIER — Premium Hotel Management",
  description:
    "Experience unparalleled hospitality with The HOTELIER. Premium hotel management system for African/Nigerian hoteliers.",
  keywords: "hotel management, Nigeria, hospitality, booking, key card access",
  openGraph: {
    title: "The HOTELIER",
    description: "Premium Hotel Management System",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="antialiased">
        {children}
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "#1F2937",
              border: "1px solid rgba(179,146,82,0.16)",
              color: "#F8F4EC",
            },
          }}
        />
      </body>
    </html>
  );
}
