import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";

import { getReminders } from "@/lib/reminders";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/layout/header";
import { MobileNav, Sidebar } from "@/components/layout/sidebar";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The whole app renders from the local database — always serve fresh data.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Wardrobe — Personal Wardrobe Manager",
    template: "%s · Wardrobe",
  },
  description: "Track, organise and care for every clothing item you own.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const reminders = await getReminders();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <Sidebar />
          <div className="flex min-h-screen flex-col pb-16 md:pb-0 md:pl-60">
            <Header reminders={reminders} />
            <main className="animate-page-in mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
              {children}
            </main>
          </div>
          <MobileNav />
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
