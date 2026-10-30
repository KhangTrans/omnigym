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
    (!role && roles.length === 0);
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
    ADMIN: "Administrator (Admin)",
    SYSTEM_ADMIN: "System Administrator",
    MANAGER: "Gym Manager",
    STAFF: "Front Desk Staff",
    TRAINER: "Personal Trainer",
  };

  const currentRoleName = roleNameMap[role] || "Internal Staff";

  return (
    <div className="min-h-screen bg-[#090d14] py-8 sm:py-12 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Navigation */}
        <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-200 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/profile" className="hover:text-zinc-200 transition-colors">
            Member Profile
          </Link>
          <span>/</span>
          <span className="text-zinc-200 font-medium">Initial Physical Assessment</span>
        </div>

        {/* Header */}
        <div className="mb-8 rounded-xl border border-white/[0.07] bg-[#111622] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-300">
                <HeartPulse className="h-3.5 w-3.5 text-emerald-400" />
                Member Physical & Health Profile
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Initial Physical Assessment
              </h1>
              <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-zinc-400">
                This fitness assessment is a prerequisite to help our system and coaches understand your medical history, joint injuries, and fitness goals, ensuring your training program is customized and safe.
              </p>
            </div>
          </div>
        </div>

        {/* Loading Auth State */}
        {loading && (
          <div className="flex min-h-[360px] flex-col items-center justify-center space-y-3 rounded-xl border border-white/[0.07] bg-[#111622] p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            <p className="text-sm text-zinc-400 font-medium">Verifying account credentials...</p>
          </div>
        )}

        {/* Unauthenticated State */}
        {!loading && !isSignedIn && (
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-8 sm:p-12 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              <AlertCircle className="h-6 w-6 text-zinc-300" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Member Sign-in Required
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Please sign in to your member account so your medical history and fitness goals are directly saved to your personal profile.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login?redirect=/khao-sat-suc-khoe"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white shadow-xs"
              >
                <LogIn className="h-4 w-4" />
                Sign In Now
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
              >
                Register Account
              </Link>
            </div>
          </div>
        )}

        {/* Non-customer authenticated user */}
        {!loading && isInternalStaff && (
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-8 sm:p-12 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              <ShieldAlert className="h-6 w-6 text-zinc-300" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Member-Only Feature (Customer)
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              You are currently signed in as <strong className="text-zinc-200">{currentRoleName}</strong>. This assessment form is intended for gym members to setup their training profile.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={getRedirectPathByRole(user)}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white shadow-xs"
              >
                Go to your portal
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Wizard Form for Member */}
        {!loading && isSignedIn && !isInternalStaff && (
          <Suspense
            fallback={
              <div className="flex min-h-[300px] flex-col items-center justify-center space-y-3 rounded-xl border border-white/[0.07] bg-[#111622] p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
                <p className="text-sm text-zinc-400">Initializing assessment form...</p>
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
