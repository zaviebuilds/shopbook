import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ShopBook — the shop book, digitized",
    template: "%s · ShopBook",
  },
  description:
    "Track customer credit and payments for your shop in seconds. Every customer checks their own balance from a private link. Free to start, built on AWS Amplify.",
};

export const viewport: Viewport = {
  themeColor: "#0a6b4a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream font-sans text-stone-900">
        {children}
      </body>
    </html>
  );
}
