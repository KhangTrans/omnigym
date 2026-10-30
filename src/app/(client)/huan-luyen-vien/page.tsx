"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Search,
  Award,
  CheckCircle2,
  Calendar,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  Users,
  UserPlus,
} from "lucide-react";

export interface VerifiedCertificate {
  name: string;
  issuingOrg: string;
}

export interface TrainerItem {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string;
  experienceYears: number;
  trainerTier?: string;
  ratingAvg: number;
  totalReviews: number;
  bio: string | null;
  verifiedCertificates: VerifiedCertificate[];
}

export default function CoachesPage() {
  const router = useRouter();
  const [trainers, setTrainers] = useState<TrainerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeSpecialization, setActiveSpecialization] = useState("all");
  const [sortBy, setSortBy] = useState<"rating" | "experience_years" | "tier">("rating");

  const specializationFilters = [
    { id: "all", label: "All Specializations" },
    { id: "Tăng Cơ", label: "Muscle Building & Strength" },
    { id: "Giảm Mỡ", label: "Fat Loss & Conditioning" },
    { id: "Pilates", label: "Pilates & Toning" },
    { id: "Yoga", label: "Yoga & Recovery" },
    { id: "Kickboxing", label: "Kickboxing & HIIT" },
    { id: "Powerlifting", label: "Powerlifting" },
  ];

  const fetchTrainers = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }
      if (activeSpecialization !== "all") {
        params.append("specialization", activeSpecialization);
      }
      params.append("sortBy", sortBy);
      params.append("sortOrder", "desc");

      const res = await fetch(`/api/trainers?${params.toString()}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}`);
      }

      const data: TrainerItem[] = await res.json();
      setTrainers(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error loading trainers";
      console.error("Error loading trainers:", message);
      setError("Unable to load trainer list from server.");
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrainers();
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, activeSpecialization, sortBy]);

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-6xl mx-auto pb-16 relative">
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1f232b] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Personal Trainers & Coaches
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            OmniGym trainers hold internationally recognized certifications (NASM, ACE, CSCS, ISSA),
            providing direct technical coaching and personalized training programs.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Recruitment CTA Button */}
          <Link
            href="/dang-ky-pt"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12151b] hover:bg-[#171b22] border border-[#1f232b] text-zinc-200 text-xs font-medium transition shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Apply as Trainer</span>
          </Link>

          {/* Quick search input */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by trainer name, specialization..."
              className="w-full pl-9 pr-4 py-2 bg-[#12151b] border border-[#1f232b] focus:border-emerald-500/50 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          </div>
        </div>
      </div>

      {/* 2. Recruitment CTA Banner */}
      <div className="rounded-xl p-5 sm:p-6 bg-[#12151b] border border-[#1f232b] flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base sm:text-lg font-semibold text-white">Are you a Fitness Coach or Trainer?</h3>
          <p className="text-xs text-zinc-400 max-w-xl">
            Join OmniGym to connect with motivated members and earn competitive compensation.
          </p>
        </div>
        <Link
          href="/dang-ky-pt"
          className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors shrink-0 flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Apply to Join
        </Link>
      </div>

      {/* 3. Specialization filters & Sorting */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {specializationFilters.map((filter) => {
            const isActive = activeSpecialization === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveSpecialization(filter.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold"
                    : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-zinc-200 hover:border-[#2e3440]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Sorting */}
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <span className="text-zinc-500 flex items-center gap-1 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Sort by:
          </span>
          <button
            onClick={() => setSortBy("rating")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors border cursor-pointer ${
              sortBy === "rating"
                ? "bg-[#171b22] text-emerald-400 border-emerald-500/40"
                : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-white"
            }`}
          >
            Top Rated
          </button>
          <button
            onClick={() => setSortBy("experience_years")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors border cursor-pointer ${
              sortBy === "experience_years"
                ? "bg-[#171b22] text-emerald-400 border-emerald-500/40"
                : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-white"
            }`}
          >
            Experience
          </button>
        </div>
      </div>

      {/* 4. Network error */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchTrainers}
            className="px-3 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-medium flex items-center gap-1 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* 5. Skeleton Loading */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-[#1f232b] bg-[#12151b] p-5 space-y-4 animate-pulse"
            >
              <div className="h-48 bg-[#171b22] rounded-lg" />
              <div className="h-4 bg-[#171b22] rounded w-2/3" />
              <div className="h-3 bg-[#171b22] rounded w-1/2" />
              <div className="h-16 bg-[#171b22]/60 rounded" />
              <div className="h-10 bg-[#171b22] rounded-lg" />
            </div>
          ))}
        </div>
      ) : trainers.length === 0 ? (
        /* 6. Empty State */
        <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-[#12151b] border border-[#1f232b] text-zinc-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-white">No Trainers Found</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              No personal trainers matched your current filters. Please try a different search keyword.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveSpecialization("all");
            }}
            className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 transition-all cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* 7. Trainer Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers.map((coach) => (
            <div
              key={coach.id}
              onClick={() => {
                router.push(`/huan-luyen-vien/${coach.id}`);
              }}
              className="group relative rounded-xl overflow-hidden border border-[#1f232b] bg-[#12151b] p-4 flex flex-col justify-between space-y-4 hover:border-[#2e3440] transition-colors cursor-pointer"
            >
              <div className="space-y-3.5">
                {/* Avatar container */}
                <div className="relative h-52 rounded-lg overflow-hidden bg-[#171b22] border border-[#232833] flex items-center justify-center">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl font-bold">
                      {getInitials(coach.fullName)}
                    </div>
                  )}

                  {/* Rating badge */}
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#0b0d11]/80 rounded-md text-[10px] font-medium text-amber-400 flex items-center gap-1 border border-[#232833]">
                    <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                    <span>{coach.ratingAvg.toFixed(1)}</span>
                    <span className="text-zinc-500 font-normal">({coach.totalReviews})</span>
                  </div>

                  {/* Verified badge */}
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-md text-[10px] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Verified</span>
                  </div>
                </div>

                {/* Trainer info */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white group-hover:text-emerald-400 transition-colors leading-tight">
                      {coach.fullName}
                    </h3>
                    <span className="text-xs font-medium text-emerald-400 shrink-0">
                      {coach.trainerTier === "MASTER"
                        ? "Master"
                        : coach.trainerTier === "SENIOR"
                        ? "Senior"
                        : "Junior"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-medium line-clamp-1">
                    {coach.specialization}
                  </p>
                </div>

                {/* Bio snippet */}
                <p className="text-xs text-zinc-400 leading-relaxed min-h-[44px] line-clamp-2">
                  {coach.bio ||
                    "Dedicated personal trainer crafting customized fitness journeys tailored to each member's goals."}
                </p>

                {/* Certificates */}
                <div className="space-y-1.5 pt-2 border-t border-[#232833]">
                  <div className="text-[11px] font-medium text-zinc-500 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Certificates ({coach.verifiedCertificates.length})</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {coach.verifiedCertificates.slice(0, 2).map((cert, certIdx) => (
                      <div
                        key={certIdx}
                        className="text-[11px] text-zinc-300 truncate flex items-center gap-1.5 bg-[#171b22] px-2 py-1 rounded-md border border-[#232833]"
                        title={`${cert.name} - ${cert.issuingOrg}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="truncate">{cert.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-[#232833]">
                <Link
                  href={`/huan-luyen-vien/${coach.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 py-2 bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-xs font-medium text-zinc-200 hover:text-white rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span>View Profile</span>
                </Link>

                <Link
                  href={`/tin-nhan?coach=${coach.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-zinc-300 hover:text-emerald-400 rounded-lg flex items-center justify-center transition-colors"
                  title="Send Message"
                >
                  <MessageSquare className="w-4 h-4" />
                </Link>

                <Link
                  href={`/huan-luyen-vien/${coach.id}#pt-packages`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-lg flex items-center justify-center transition-colors"
                  title="Book Training Session"
                >
                  <Calendar className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}