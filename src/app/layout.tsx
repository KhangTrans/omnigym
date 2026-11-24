import type { Metadata } from "next";
import { AuthProvider } from "./AuthProvider";
import {
  SWRProvider,
  ToastProvider,
  TopProgressBar,
} from "@/components/providers";
import { PushNotificationManager } from "@/components/shared/PushNotificationManager";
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
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <SWRProvider>
            <ToastProvider>
              <TopProgressBar />
              <PushNotificationManager />
              {children}
            </ToastProvider>
          </SWRProvider>
        </AuthProvider>
      </body>
    </html>
  );
}