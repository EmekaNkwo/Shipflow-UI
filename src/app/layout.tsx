import type { Metadata } from "next";

import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Providers } from "../providers";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "ShipFlow - Delivery Management",
  description: "Efficient delivery management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`antialiased bg-gray-50 text-gray-900 min-h-screen flex flex-col`}
      >
        <Providers>
          <Navbar />
          <main className="flex-1 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </Providers>
      </body>
    </html>
  );
}
