import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Satellite Image Dehazing",
  description: "Advanced satellite image dehazing using AI technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <div className="relative min-h-screen bg-black overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="relative z-10">
            <nav className="border-b border-white/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                  <div className="flex items-center">
                    <h1 className="text-xl font-bold text-gradient">
                      Satellite Dehazing
                    </h1>
                  </div>
                  <div className="flex items-center gap-4">
                    <a
                      href="/dev"
                      className="text-gray-300 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                        />
                      </svg>
                      Dev Mode
                    </a>
                    <a
                      href="#"
                      className="text-gray-300 hover:text-white transition-colors"
                    >
                      About
                    </a>
                  </div>
                </div>
              </div>
            </nav>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
