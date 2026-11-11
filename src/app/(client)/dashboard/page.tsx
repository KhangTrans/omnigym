"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { latestArticles } from "../knowledge/articlesData";
import {
  Zap,
  Calendar,
  MapPin,
  Star,
  Clock,
  ChevronRight,
  Phone,
  Mail,
  Sparkles,
  Send,
  Flame,
  HeartPulse,
  Users,
  Building2,
} from "lucide-react";
import CheckInQrCard from "@/components/customer/CheckInQrCard";
import { CustomerPlateauBanner } from "@/components/customer/plateau";
import { useAuth } from "@/app/AuthProvider";

export default function ClientDashboardPage() {
  const router = useRouter();
  const { isSignedIn, user } = useAuth();
  const [gymData, setGymData] = useState<any>(null);
  const [loadingGym, setLoadingGym] = useState(true);

  // Fetch dynamic gym info from API
  useEffect(() => {
    const fetchGym = async () => {
      try {
        const res = await fetch("/api/gym-info");
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            setGymData(json.data);
          }
        }
      } catch (err) {
        console.warn("Failed to load gym info:", err);
      } finally {
        setLoadingGym(false);
      }
    };
    fetchGym();
  }, []);

  // Compute real-time gym opening status
  const isGymOpenNow = () => {
    if (!gymData?.operatingHours) return true;
    const now = new Date();
    const day = now.getDay(); // 0: Sunday, 6: Saturday
    const isWeekend = day === 0 || day === 6;
    const openTimeStr = isWeekend
      ? gymData.operatingHours.weekendOpen || "06:00"
      : gymData.operatingHours.weekdayOpen || "05:30";
    const closeTimeStr = isWeekend
      ? gymData.operatingHours.weekendClose || "21:30"
      : gymData.operatingHours.weekdayClose || "22:00";

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [openH, openM] = openTimeStr.split(":").map(Number);
    const [closeH, closeM] = closeTimeStr.split(":").map(Number);
    const openMinutes = openH * 60 + (openM || 0);
    const closeMinutes = closeH * 60 + (closeM || 0);

    return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  };

  const isOpen = isGymOpenNow();

  // Background gym image
  const gymBgImage =
    gymData?.gallery?.[1]?.url ||
    gymData?.gallery?.[0]?.url ||
    gymData?.workoutZones?.[1]?.image ||
    gymData?.workoutZones?.[0]?.image ||
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1600&auto=format&fit=crop&q=80";

  // Display info with safe fallback
  const gymInfo = {
    name: gymData?.name || "OmniGym Fitness & Yoga Center",
    slogan: gymData?.slogan || "Elevate Fitness - Surpass All Limits",
    address:
      gymData?.address ||
      "123 3/2 Street, Xuan Khanh Ward, Ninh Kieu District, Can Tho City",
    hotline: gymData?.hotline || "1900 8899",
    phone: gymData?.phone || "0292 388 9988",
    email: gymData?.email || "contact@omnigym.vn",
    status: isOpen ? "Open Now" : "Closed",
    weekdayHours: `${gymData?.operatingHours?.weekdayOpen || "05:30"} - ${
      gymData?.operatingHours?.weekdayClose || "22:00"
    }`,
    weekendHours: `${gymData?.operatingHours?.weekendOpen || "06:00"} - ${
      gymData?.operatingHours?.weekendClose || "21:30"
    }`,
    rating: gymData?.rating || "4.9",
    totalReviews: gymData?.reviews?.length || 128,
    occupancy: 86,
    maxCapacity: gymData?.capacity || 350,
    totalArea: gymData?.totalArea || "2,500 m²",
  };

  // Coaches list
  const coachesList =
    Array.isArray(gymData?.trainers) && gymData.trainers.length > 0
      ? gymData.trainers.slice(0, 3)
      : [
          {
            name: "Master PT Marcus Tu",
            role: "Hypertrophy & Strength Coach",
            rating: "5.0",
            exp: "9 years experience",
            avatarUrl:
              "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&auto=format&fit=crop&q=80",
          },
          {
            name: "Coach Thao Linh",
            role: "Therapeutic Yoga & Mobility",
            rating: "5.0",
            exp: "7 years experience",
            avatarUrl:
              "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&auto=format&fit=crop&q=80",
          },
          {
            name: "Coach Kai Hoan",
            role: "Kickboxing & Conditioning",
            rating: "4.8",
            exp: "6 years experience",
            avatarUrl:
              "https://images.unsplash.com/photo-1549476464-37392f717541?w=600&auto=format&fit=crop&q=80",
          },
        ];

  const news = latestArticles.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-fade-in text-zinc-300 w-full">
      {/* UC-61: Training Plateau Alert & Coach Guidance for Member */}
      {isSignedIn && <CustomerPlateauBanner />}

      {/* Top section: Check-in QR & Gym Center Info */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch w-full">
        {/* Left Column: CHECK-IN QR CARD (Customer) or GUEST WELCOME HERO (Guest) */}
        <div className="w-full xl:col-span-5 flex">
          {isSignedIn ? (
            <div className="w-full flex flex-col">
              <CheckInQrCard
                onOpenHistory={() => router.push("/profile?tab=check-in-history")}
              />
            </div>
          ) : (
            <div className="w-full rounded-xl bg-[#12151b] border border-[#1f232b] p-5 sm:p-6 flex flex-col justify-between relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    New Member
                  </span>
                  <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    <Star className="w-3 h-3 fill-amber-400" /> Special Offer
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
                    Experience Training at OmniGym
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    2,500m² fitness facility with world-class equipment and dedicated 1-on-1 personal trainers.
                  </p>
                </div>

                {/* Benefits for Guest */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Free 1-Day Trial Pass</p>
                      <p className="text-[11px] text-zinc-400">Experience facilities & posture assessment with coach</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <HeartPulse className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Complimentary InBody 770 Scan</p>
                      <p className="text-[11px] text-zinc-400">Body composition analysis & goal consultation</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Flame className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Save Up to 20%</p>
                      <p className="text-[11px] text-zinc-400">For new members enrolling online</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action CTA for Guest */}
              <div className="pt-4 space-y-2.5 border-t border-[#1f232b] mt-4">
                <Link
                  href="/register"
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                >
                  <span>Register Membership Now</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <Link
                    href="/packages"
                    className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                  >
                    View Membership Plans
                  </Link>
                  <Link
                    href="/login"
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    Already have an account? <span className="text-zinc-200 underline">Log In</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: GYM CENTER INFO OVERVIEW */}
        <div className="relative rounded-xl xl:col-span-7 overflow-hidden border border-[#1f232b] bg-[#12151b] flex flex-col justify-between min-h-[380px]">
          {/* Background image overlay */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              src={gymBgImage}
              alt="OmniGym Facility Background"
              className="w-full h-full object-cover object-center filter brightness-[0.4] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-[#0b0d11]/80" />
          </div>

          {/* Foreground content */}
          <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 h-full">
            {/* Header facility */}
            <div className="flex flex-wrap justify-between items-center border-b border-[#232833] pb-4 gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm sm:text-base text-white">
                  OmniGym Facility Center
                </h3>
              </div>
              <Link
                href="/gym-info"
                className="px-3 py-1.5 bg-[#171b22] hover:bg-[#202530] text-zinc-200 border border-[#2a2f3a] rounded-lg text-xs font-medium transition-colors flex items-center gap-1 shrink-0"
              >
                <span>View Details</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Gym details */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div className="flex gap-3 items-start min-w-0 flex-1">
                  <div className="p-2.5 rounded-lg bg-[#171b22] border border-[#2a2f3a] text-emerald-400 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-base sm:text-lg text-white truncate">
                      {gymInfo.name}
                    </h4>
                    <p className="text-xs text-zinc-300 mt-0.5 line-clamp-2">
                      {gymInfo.address}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {gymInfo.slogan}
                    </p>
                  </div>
                </div>

                {/* Status & rating badges */}
                <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                      isOpen
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-amber-400"}`} />
                    {gymInfo.status}
                  </span>
                  <span className="text-xs font-medium text-amber-400 flex items-center gap-1 bg-[#171b22] px-2.5 py-1 rounded-md border border-[#2a2f3a]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />{" "}
                    {gymInfo.rating}
                  </span>
                </div>
              </div>

              {/* Live stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" /> Opening Hours
                  </span>
                  <p className="font-medium text-xs text-white tabular-nums">
                    Mon - Fri: {gymInfo.weekdayHours}
                  </p>
                  <p className="text-[11px] text-zinc-400 tabular-nums">
                    Sat - Sun: {gymInfo.weekendHours}
                  </p>
                </div>

                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400" /> Occupancy
                  </span>
                  <p className="font-medium text-xs text-emerald-400 tabular-nums">
                    {gymInfo.occupancy} / {gymInfo.maxCapacity} members
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Current density ~24%
                  </p>
                </div>

                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-emerald-400" /> Floor Area
                  </span>
                  <p className="font-medium text-xs text-white">
                    {gymInfo.totalArea}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    Modern fitness standard
                  </p>
                </div>
              </div>

              {/* Contact info: Hotline & Email */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-zinc-300">
                <a
                  href={`tel:${gymInfo.hotline.replace(/\s+/g, "")}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Hotline: <strong className="text-white font-medium">{gymInfo.hotline}</strong></span>
                </a>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <a
                  href={`mailto:${gymInfo.email}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{gymInfo.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section: PT grid list & Knowledge widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: MEET THE PTS (2/3 width) */}
        <div className="p-5 sm:p-6 rounded-xl lg:col-span-2 space-y-5 bg-[#12151b] border border-[#1f232b]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#232833] pb-4 gap-3">
            <div>
              <h3 className="font-semibold text-base text-white">
                Personal Trainers
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Certified international coaching team dedicated to your progress
              </p>
            </div>
            <Link
              href="/trainers"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition self-start sm:self-center"
            >
              <span>View All Coaches</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coachesList.map((coach: any, index: number) => (
              <div
                key={coach.id || index}
                className="group relative rounded-xl border border-[#1f232b] bg-[#171b22] hover:border-[#2e3440] transition-colors p-3.5 space-y-3 flex flex-col justify-between"
              >
                {/* Coach photo */}
                <div className="relative h-44 sm:h-48 rounded-lg overflow-hidden bg-[#12151b] flex items-center justify-center border border-[#232833]">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg font-bold">
                      {coach.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#0b0d11]/80 rounded-md text-[10px] font-medium text-amber-400 flex items-center gap-1 border border-[#232833]">
                    <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />{" "}
                    {coach.rating || "5.0"}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                    {coach.name}
                  </h4>
                  <p className="text-xs text-emerald-400 font-medium line-clamp-1">
                    {coach.role || coach.specs?.[0] || "Personal Trainer"}
                  </p>
                  <p className="text-xs text-zinc-400">{coach.exp || "Fitness Specialist"}</p>
                </div>

                {/* Profile button */}
                <Link
                  href={`/trainers/${coach.id || ""}`}
                  className="w-full py-1.5 bg-[#12151b] hover:bg-[#202530] text-zinc-200 border border-[#232833] rounded-lg text-xs font-medium transition-colors text-center flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>View Profile</span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: KNOWLEDGE & NEWSLETTER (1/3 width) */}
        <div className="space-y-6">
          {/* TRAINING INSIGHTS CARD */}
          <div className="p-5 sm:p-6 rounded-xl space-y-4 bg-[#12151b] border border-[#1f232b]">
            <div className="flex justify-between items-center border-b border-[#232833] pb-3">
              <h3 className="font-semibold text-xs text-white">
                Training Insights
              </h3>
              <Link
                href="/knowledge"
                className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-0.5"
              >
                Read More <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {news.map((item, index) => (
                <Link
                  key={index}
                  href={`/knowledge/${item.slug}`}
                  className="block group p-3 rounded-lg border border-[#232833] bg-[#171b22] hover:border-[#2e3440] hover:bg-[#1a1e27] transition-colors"
                >
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-emerald-400 font-medium">
                      {item.category}
                    </span>
                    <span className="text-zinc-500">•</span>
                    <span className="text-zinc-500">{item.readTime}</span>
                  </div>
                  <h4 className="font-medium text-xs text-zinc-200 mt-1 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* NEWSLETTER SUBSCRIBE CARD */}
          <div className="p-5 sm:p-6 rounded-xl bg-[#12151b] border border-[#1f232b] space-y-3">
            <div>
              <h3 className="font-semibold text-sm text-white">
                OmniGym Newsletter
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Receive weekly nutrition tips and training methodologies from certified coaches.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center mt-2"
            >
              <input
                type="email"
                required
                placeholder="Enter your email..."
                className="w-full pl-3 pr-10 py-2 bg-[#171b22] border border-[#232833] focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-md flex items-center justify-center transition-colors cursor-pointer"
                title="Subscribe"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
