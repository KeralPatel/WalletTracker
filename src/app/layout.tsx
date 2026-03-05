import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Knightsbridge Wallet Tracker",
  description:
    "Track your crypto portfolio, NFTs, and transaction history across Ethereum, Polygon, and Base.",
  keywords: ["crypto", "wallet", "DeFi", "NFT", "portfolio tracker", "web3"],
  openGraph: {
    title: "Knightsbridge Wallet Tracker",
    description: "Your on-chain portfolio dashboard",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
