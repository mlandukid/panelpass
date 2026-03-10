import type { Metadata } from "next";
import { Bebas_Neue, DM_Sans } from "next/font/google";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PanelPass — Comic Book Discovery for South Africa",
  description:
    "Discover, rate, and track comic books. The ultimate Letterboxd-style platform for South African comic readers.",
  keywords: ["comics", "comic books", "South Africa", "manga", "Marvel", "DC", "ratings", "reviews"],
  openGraph: {
    title: "PanelPass — Read. Rate. Obsess.",
    description: "The ultimate comic book tracker, built for South Africa.",
    type: "website",
    locale: "en_ZA",
    siteName: "PanelPass",
  },
  twitter: {
    card: "summary_large_image",
    title: "PanelPass — Read. Rate. Obsess.",
    description: "The ultimate comic book tracker, built for South Africa.",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-ZA" className={`${bebasNeue.variable} ${dmSans.variable}`}>
      <body
        style={{
          fontFamily: "var(--font-dm-sans, 'DM Sans', sans-serif)",
          backgroundColor: "#f5f0e8",
          color: "#0a0a0a",
        }}
      >
        {children}
      </body>
    </html>
  );
}
