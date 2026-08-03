import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { BottomNav, Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./globals.css";
import { Provider } from "@/lib/provider";
import { ThemeToaster } from "@/components/theme-toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Free Fire Esports Platform",
  description:
    "Competitive esports matchmaking and tournament platform for Free Fire",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
       <Provider>
        <Navbar />
        <div className="flex-1 flex flex-col">
          {children}
        </div>
        <Footer />
        <BottomNav />
        <ThemeToaster />
       </Provider>
      </body>
    </html>
  );
}