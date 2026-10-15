"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import {
  HeartPulse,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  LogIn,
  AlertCircle,
  Loader2,
  CheckCircle,
  ShieldAlert,
} from "lucide-react";
import { useAuth, getRedirectPathByRole } from "@/app/AuthProvider";
import AssessmentWizard from "@/components/customer/assessment/AssessmentWizard";

export default function InitialAssessmentPage() {
  const { user, isSignedIn, loading } = useAuth();

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const isCustomer =
    role === "CUSTOMER" ||
    roles.includes("CUSTOMER") ||
    (!role && roles.length === 0); // fallback default
  const isInternalStaff =
    isSignedIn &&
    !isCustomer &&
    (role === "ADMIN" ||
      role === "SYSTEM_ADMIN" ||
      role === "MANAGER" ||
      role === "STAFF" ||
      role === "TRAINER" ||
      roles.includes("ADMIN") ||
      roles.includes("STAFF") ||
      roles.includes("TRAINER") ||
      roles.includes("MANAGER"));

  const roleNameMap: Record<string, string> = {
    ADMIN: "Quản trị viên (Admin)",
    SYSTEM_ADMIN: "Quản trị viên hệ thống",
    MANAGER: "Quản lý phòng gym (Manager)",
    STAFF: "Nhân viên lễ tân (Staff)",
    TRAINER: "Huấn luyện viên (Trainer)",
  };

  const currentRoleName = roleNameMap[role] || "Nhân sự nội bộ";

  return (
    <div className="min-h-screen bg-[#070b13] py-8 sm:py-12 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Navigation */}
        <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-200 transition">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/profile" className="hover:text-zinc-200 transition">
            Hồ sơ hội viên
          </Link>
          <span>/</span>
          <span className="text-emerald-400">Khảo sát thể trạng ban đầu</span>
        </div>

        {/* Header giới thiệu chức năng */}
        <div className="mb-8 rounded-2xl border border-[#1a2438] bg-gradient-to-r from-[#0c1424] via-[#101b33] to-[#0c1424] p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <HeartPulse className="h-3.5 w-3.5" />
                HỒ SƠ THỂ TRẠNG & SỨC KHỎE HỘI VIÊN
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-50">
                Đánh Giá Thể Trạng Ban Đầu
              </h1>
              <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-zinc-400">
                Khảo sát sức khỏe là điều kiện tiên quyết giúp hệ thống và huấn luyện viên
                hiểu rõ tiền sử bệnh lý, chấn thương xương khớp và mục tiêu thể hình của bạn.
                Từ đó, lộ trình tập luyện cá nhân hóa sẽ được xây dựng khoa học và bảo đảm an toàn tối đa.
              </p>
            </div>
          </div>
        </div>

        {/* Trạng thái Loading Auth */}
        {loading && (
          <div className="flex min-h-[360px] flex-col items-center justify-center space-y-3 rounded-2xl border border-[#1a2438] bg-[#0c1424] p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="text-sm text-zinc-400">Đang xác thực thông tin tài khoản...</p>
          </div>
        )}

        {/* Trạng thái chưa đăng nhập */}
        {!loading && !isSignedIn && (
          <div className="rounded-2xl border border-amber-500/30 bg-[#0c1424] p-8 sm:p-12 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-400">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100">
              Yêu cầu đăng nhập tài khoản Hội viên
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Bạn cần đăng nhập tài khoản Hội viên để thông tin khảo sát y tế và mục tiêu thể hình
              được lưu trữ trực tiếp vào hồ sơ cá nhân của bạn.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login?redirect=/khao-sat-suc-khoe"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                <LogIn className="h-4 w-4" />
                Đăng nhập ngay
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-[#1a2438] bg-[#121c32] px-6 py-3 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:text-white"
              >
                Đăng ký tài khoản
              </Link>
            </div>
          </div>
        )}

        {/* Trạng thái đăng nhập nhưng không phải Hội viên (Admin, Staff, Trainer...) */}
        {!loading && isInternalStaff && (
          <div className="rounded-2xl border border-blue-500/30 bg-[#0c1424] p-8 sm:p-12 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100">
              Chức năng dành riêng cho Hội viên (Customer)
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Bạn hiện đang đăng nhập với tài khoản <strong className="text-zinc-200">{currentRoleName}</strong>. Biểu mẫu khảo sát thể trạng này được dùng để thiết lập hồ sơ rèn luyện cho khách hàng hội viên.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={getRedirectPathByRole(user)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                Về trang quản lý của bạn
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Wizard Form khi đã đăng nhập và là Hội viên */}
        {!loading && isSignedIn && !isInternalStaff && (
          <Suspense
            fallback={
              <div className="flex min-h-[300px] flex-col items-center justify-center space-y-3 rounded-2xl border border-[#1a2438] bg-[#0c1424] p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <p className="text-sm text-zinc-400">Đang khởi tạo biểu mẫu khảo sát...</p>
              </div>
            }
          >
            <AssessmentWizard />
          </Suspense>
        )}
      </div>
    </div>
  );
}
