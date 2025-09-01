import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DineEasy - Restaurant Management System",
  description: "Modern restaurant management system with real-time order tracking",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} liquid-bg`}>
        <Providers>
          <div className="min-h-screen relative overflow-hidden">
            {/* Liquid background elements */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-liquid-float"></div>
              <div className="absolute top-3/4 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-liquid-float" style={{animationDelay: '5s'}}></div>
              <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-liquid-float" style={{animationDelay: '10s'}}></div>
            </div>
            
            {/* Main content */}
            <div className="relative z-10">
              {children}
            </div>
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
