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
    <div className="min-h-screen bg-[#090d14] py-8 sm:py-12 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Navigation */}
        <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-200 transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/profile" className="hover:text-zinc-200 transition-colors">
            Hồ sơ hội viên
          </Link>
          <span>/</span>
          <span className="text-zinc-200 font-medium">Khảo sát thể trạng ban đầu</span>
        </div>

        {/* Header giới thiệu chức năng */}
        <div className="mb-8 rounded-xl border border-white/[0.07] bg-[#111622] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300">
                <HeartPulse className="h-3.5 w-3.5 text-emerald-400" />
                Hồ sơ thể trạng & sức khỏe hội viên
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Đánh giá thể trạng ban đầu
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
          <div className="flex min-h-[360px] flex-col items-center justify-center space-y-3 rounded-xl border border-white/[0.07] bg-[#111622] p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            <p className="text-sm text-zinc-400 font-medium">Đang xác thực thông tin tài khoản...</p>
          </div>
        )}

        {/* Trạng thái chưa đăng nhập */}
        {!loading && !isSignedIn && (
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-8 sm:p-12 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              <AlertCircle className="h-6 w-6 text-zinc-300" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Yêu cầu đăng nhập tài khoản hội viên
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Bạn cần đăng nhập tài khoản hội viên để thông tin khảo sát y tế và mục tiêu thể hình
              được lưu trữ trực tiếp vào hồ sơ cá nhân của bạn.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login?redirect=/khao-sat-suc-khoe"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white shadow-xs"
              >
                <LogIn className="h-4 w-4" />
                Đăng nhập ngay
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
              >
                Đăng ký tài khoản
              </Link>
            </div>
          </div>
        )}

        {/* Trạng thái đăng nhập nhưng không phải Hội viên */}
        {!loading && isInternalStaff && (
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-8 sm:p-12 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              <ShieldAlert className="h-6 w-6 text-zinc-300" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Chức năng dành riêng cho hội viên (Customer)
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Bạn hiện đang đăng nhập với tài khoản <strong className="text-zinc-200">{currentRoleName}</strong>. Biểu mẫu khảo sát thể trạng này được dùng để thiết lập hồ sơ rèn luyện cho khách hàng hội viên.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={getRedirectPathByRole(user)}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white shadow-xs"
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
              <div className="flex min-h-[300px] flex-col items-center justify-center space-y-3 rounded-xl border border-white/[0.07] bg-[#111622] p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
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
