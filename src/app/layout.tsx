import type { Metadata } from "next";
import { AuthProvider } from "./AuthProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { SWRProvider } from "@/components/SWRProvider";
import TopProgressBar from "@/components/TopProgressBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "OmniGym - Smart Fitness & Gym Management Platform",
  description: "OmniGym - Premium gym management and personal trainer platform providing tailored workout plans, nutrition guidance, and professional coaching.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <SWRProvider>
            <ToastProvider>
              <TopProgressBar />
              {children}
            </ToastProvider>
          </SWRProvider>
        </AuthProvider>
      </body>
    </html>
  );
}