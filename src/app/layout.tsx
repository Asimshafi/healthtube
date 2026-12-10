import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HealthTube — Curated Healthcare Video Discovery | Mate Technologies",
  description:
    "Discover trustworthy, editorially curated healthcare education videos on diseases, prevention, symptoms, treatments, and healthy living. Built by Mate Technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-navy-900 font-sans">
        {children}
      </body>
    </html>
  );
}
