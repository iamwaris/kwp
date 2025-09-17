import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Providers from "@/components/Providers";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "kwikairsolutions",
  description: "Air freight, cargo and parcel delivery management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en">
      <body className="flex min-h-screen bg-gray-100">
        <Providers>
          <Sidebar />
          <main className="flex-1 overflow-x-auto p-4 ">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
