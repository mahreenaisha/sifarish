import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PhoneFrame } from "@/components/PhoneFrame";

const plusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "400 800",
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sifarish · Swiggy Student Rewards",
  description:
    "See where your friends ate, book a table on Dineout, rate your visit, and earn points.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body>
        <PhoneFrame>{children}</PhoneFrame>
      </body>
    </html>
  );
}
