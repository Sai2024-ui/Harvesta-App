import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Harvesta - Premium Agriculture Marketplace",
  description: "Connecting local farmers, producers, and businesses with premium agricultural produce and products.",
  keywords: ["agriculture", "marketplace", "farming", "organic", "harvest", "crops"],
};

import { ToastProvider } from "@/context/ToastContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="font-sans min-h-screen bg-neutral-50 text-neutral-900 flex flex-col">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
