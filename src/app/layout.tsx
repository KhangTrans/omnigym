import { ClerkProvider } from "@clerk/nextjs";
import { viVN } from "@clerk/localizations";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OmniGym - Hệ Thống Quản Lý & Luyện Tập Thông Minh",
  description: "OmniGym - Nền tảng kết nối Huấn luyện viên cá nhân và Hội viên phòng tập cao cấp, cung cấp giáo án luyện tập, thực đơn dinh dưỡng và quản lý chuyên nghiệp.",
};

const clerkTheme = {
  elements: {
    card: "bg-[#0d1527] border border-[#1a2438] text-white rounded-2xl shadow-2xl",
    headerTitle: "text-white font-extrabold text-xl",
    headerSubtitle: "text-zinc-400 text-xs",
    socialButtonsBlockButton: "bg-[#0c101d] border border-zinc-800 hover:bg-zinc-800/30 text-white transition-colors py-2.5",
    socialButtonsBlockButtonText: "text-zinc-200 font-semibold text-xs",
    formButtonPrimary: "bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg transition-all py-2.5 text-xs uppercase tracking-wider",
    formFieldLabel: "text-zinc-400 font-bold text-xs uppercase tracking-widest",
    formFieldInput: "bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 text-white rounded-xl py-2.5 text-xs",
    footerActionText: "text-zinc-400 text-xs",
    footerActionLink: "text-emerald-400 hover:text-emerald-500 font-bold",
    footer: "hidden", // Hide "Secured by Clerk" globally
    dividerLine: "bg-zinc-800",
    dividerText: "text-zinc-550 bg-[#0d1527] px-2 text-[10px] font-bold uppercase",
    
    // User Button popover overrides
    userButtonPopoverCard: "bg-[#0d1527] border border-[#1a2438] text-white rounded-2xl shadow-2xl",
    userButtonPopoverActionButton: "hover:bg-slate-800 text-zinc-300 hover:text-white transition-colors py-2.5",
    userButtonPopoverActionButtonText: "text-zinc-200 text-xs font-semibold",
    userButtonPopoverActionButtonIcon: "text-zinc-400",
    userButtonPopoverFooter: "hidden",
    userPreviewMainIdentifier: "text-white font-bold",
    userPreviewSecondaryIdentifier: "text-zinc-400 text-xs",
    avatarBox: "rounded-full border border-[#1a2438]",
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider localization={viVN} appearance={clerkTheme}>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}