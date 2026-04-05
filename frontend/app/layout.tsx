import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { auth } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PYQ Platform | Master Your Exams",
  description: "Access thousands of UPSC, SSC, and NTA previous year papers with AI-powered solutions.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 antialiased`}>
        <SessionProvider session={session}>
          <div className="flex flex-col min-h-screen">
            <Navbar user={session?.user} />
            <main className="flex-grow">
              {children}
            </main>
            <footer className="py-12 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
              <div className="max-w-7xl mx-auto px-4 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  © {new Date().getFullYear()} PYQ Platform. All rights reserved.
                </p>
                <div className="flex justify-center space-x-6 mt-4">
                  <span className="text-xs text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer">Privacy Policy</span>
                  <span className="text-xs text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer">Terms of Service</span>
                  <span className="text-xs text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer">Contact Us</span>
                </div>
              </div>
            </footer>
          </div>
          <Toaster position="bottom-right" />
        </SessionProvider>
      </body>
    </html>
  );
}
