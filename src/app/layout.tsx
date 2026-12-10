import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ballpark: how well do you know what you don't know?",
  description:
    "A daily estimation game. Give a 90% confidence range for five surprising facts and find out how well calibrated you really are.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d0f14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="mx-auto flex w-full max-w-[540px] items-center justify-between px-5 pt-5">
          <Link href="/" className="-ml-2 flex min-h-11 items-center px-2 text-xl font-bold tracking-tight">
            Ballpark
          </Link>
          <nav aria-label="Main" className="flex gap-1">
            <Link href="/play?mode=practice" className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:text-text">
              Practice
            </Link>
            <Link href="/stats" className="-mr-2 flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:text-text">
              Stats
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-[540px] flex-1 px-5 pb-16 pt-6">{children}</main>
      </body>
    </html>
  );
}
