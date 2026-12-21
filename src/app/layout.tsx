import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter_Tight, Newsreader } from "next/font/google";
import "./globals.css";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif-family",
  weight: ["300", "400", "500"],
  display: "swap",
});
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono-family", display: "swap" });

export const metadata: Metadata = {
  title: "Afterimage — deletion that stays gone",
  description:
    "A concept for tracing information through AI systems, coordinating deletion, and checking whether it resurfaces.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
