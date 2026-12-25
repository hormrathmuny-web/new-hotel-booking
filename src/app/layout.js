import { Geist, Geist_Mono } from "next/font/google";
import { getSiteContent } from "@/services/site-service";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata() {
  const content = await getSiteContent().catch(() => null);
  const hotelName = content?.settings?.hotelName?.trim() || "StayEasy";

  return {
    title: { default: hotelName, template: `%s | ${hotelName}` },
    description: `Rooms, dining, celebrations, and local discoveries at ${hotelName}.`,
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
