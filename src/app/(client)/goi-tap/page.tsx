"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Check,
  ShoppingBag,
  ChevronRight,
  Star,
  ArrowRight,
  TrendingUp,
  UserCheck,
  RefreshCw,
  AlertCircle,
  Inbox,
} from "lucide-react";
import PTPackageCard from "@/components/client/packages/PTPackageCard";
import SelectTrainerModal from "@/components/client/packages/SelectTrainerModal";
import PackageFilterTabs, {
  PackageTabType,
} from "@/components/client/packages/PackageFilterTabs";

/**
 * Model thông tin gói tập nhận từ API
 */
export interface PackageItem {
  id: string;
  name: string;
  type: "MEMBERSHIP" | "PT";
  price: number;
  durationDays: number;
  totalSessions: number;
  isActive: boolean;
  durationDisplay?: string;
  description?: string;
  benefits?: string[];
  facilityPrivileges?: string[];
  trainerTier?: string;
}

/**
 * Giao diện hiển thị danh mục Gói tập OMNIGYM (PackageListPage)
 */
export default function PackageListPage() {
  const [activeTab, setActiveTab] = useState<PackageTabType>("all");
  const [membershipPackages, setMembershipPackages] = useState<PackageItem[]>([]);
  const [ptPackages, setPtPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPTPackage, setSelectedPTPackage] = useState<PackageItem | null>(null);

  // Hàm làm mới lại danh sách theo yêu cầu của người dùng
  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resMembership, resPT] = await Promise.all([
        fetch("/api/packages?type=MEMBERSHIP", { cache: "no-store" }),
        fetch("/api/packages?type=PT", { cache: "no-store" }),
      ]);

      if (!resMembership.ok || !resPT.ok) {
        throw new Error(
          `Máy chủ phản hồi trạng thái ${!resMembership.ok ? resMembership.status : resPT.status}`
        );
      }

      const [membershipData, ptData]: [PackageItem[], PackageItem[]] = await Promise.all([
        resMembership.json(),
        resPT.json(),
      ]);

      setMembershipPackages(membershipData);
      setPtPackages(ptData);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      console.error("Lỗi khi tải gói tập từ API:", message);
      setError("Không thể tải danh sách gói tập từ máy chủ. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function loadInitialPackages() {
      try {
        const [resMembership, resPT] = await Promise.all([
          fetch("/api/packages?type=MEMBERSHIP", { cache: "no-store" }),
          fetch("/api/packages?type=PT", { cache: "no-store" }),
        ]);

        if (!resMembership.ok || !resPT.ok) {
          throw new Error("Không thể kết nối đến máy chủ.");
        }

        const [membershipData, ptData]: [PackageItem[], PackageItem[]] = await Promise.all([
          resMembership.json(),
          resPT.json(),
        ]);

        if (!ignore) {
          setMembershipPackages(membershipData);
          setPtPackages(ptData);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message = err instanceof Error ? err.message : "Đã xảy ra lỗi";
          console.error("Lỗi tải gói tập:", message);
          setError("Không thể tải danh sách gói tập từ máy chủ. Vui lòng thử lại sau.");
          setLoading(false);
        }
      }
    }

    loadInitialPackages();

    return () => {
      ignore = true;
    };
  }, []);

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const experts = [
    {
      name: "Alex Nguyễn",
      role: "MASTER TRAINER",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Trần Đạt",
      role: "SENIOR COACH",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Thanh Hằng",
      role: "ACE SPECIALIST",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Minh Tú",
      role: "IFBB MASTER PT",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Lan Anh",
      role: "WELLNESS YOGA PT",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      verified: false,
    },
  ];

  return (
    <div className="space-y-10 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-linear-to-r from-emerald-500/10 via-[#0d1527] to-[#070b13] border border-[#1a2438] p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl">
        <div className="space-y-4 max-w-lg text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-black uppercase tracking-wider">
            <ShoppingBag className="w-3.5 h-3.5" /> GÓI TẬP OMNIGYM
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Nâng tầm vóc dáng cùng <br className="hidden md:inline" />
            <span className="bg-linear-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent">
              Đặc quyền hội viên cao cấp
            </span>
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Đăng ký gói thẻ tập gym linh hoạt, huấn luyện viên cá nhân 1-kèm-1 chất lượng cao giúp
            bạn bứt phá giới hạn nhanh chóng.
          </p>
        </div>
        <div className="relative w-36 h-36 md:w-44 md:h-44 bg-linear-to-tr from-emerald-500/20 to-emerald-600/10 rounded-full flex items-center justify-center border border-[#1a2438] shadow-inner shrink-0">
          <Sparkles className="absolute w-6 h-6 text-emerald-400 top-2 right-2 animate-pulse" />
          <ShoppingBag className="w-16 h-16 text-emerald-400" />
        </div>
      </div>

      {/* HORIZONTAL CAROUSEL OF TRAINING EXPERTS (HLV) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              Chuyên gia đào tạo (PT)
            </h2>
            <p className="text-[11px] text-zinc-500">
              Đồng hành cùng học viên đạt mục tiêu hình thể hoàn mỹ
            </p>
          </div>
          <Link
            href="/huan-luyen-vien"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-0.5"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Scroll View Carousel */}
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-zinc-800">
          {experts.map((exp, idx) => (
            <div
              key={idx}
              className="w-48 bg-[#0d1527] border border-[#1a2438] hover:border-emerald-500/25 rounded-2xl p-4 flex flex-col items-center justify-between space-y-4 snap-start shrink-0 transition-all duration-300 shadow-md group"
            >
              <div className="relative">
                <img
                  src={exp.avatar}
                  alt={exp.name}
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-500/15 group-hover:ring-emerald-500/30 transition-all duration-300"
                />
                {exp.verified && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0d1527] flex items-center justify-center shadow-sm">
                    <Check className="w-3 h-3 text-zinc-950 stroke-[3px]" />
                  </span>
                )}
              </div>

              <div className="text-center space-y-1">
                <h4 className="font-extrabold text-xs text-white truncate max-w-35">
                  {exp.name}
                </h4>
                <p className="text-[9px] text-emerald-400 font-extrabold tracking-wider uppercase truncate max-w-35">
                  {exp.role}
                </p>
                <div className="flex justify-center text-amber-400 pt-0.5">
                  {[...Array(exp.rating)].map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-amber-400 stroke-none" />
                  ))}
                </div>
              </div>

              <Link
                href="/huan-luyen-vien"
                className="w-full py-1.5 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/20 text-[10px] font-bold text-zinc-300 hover:text-white rounded-lg text-center transition-all"
              >
                Xem Profile
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* FILTER BUTTONS / TABS */}
      <PackageFilterTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        membershipCount={membershipPackages.length}
        ptCount={ptPackages.length}
      />

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 font-bold transition-colors cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 1. MEMBERSHIP PACKAGES SECTION */}
      {(activeTab === "all" || activeTab === "gym") && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Gói Thẻ Hội Viên OmniGym
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Truy cập tập luyện linh hoạt theo kỳ hạn niêm yết
              </p>
            </div>
            <button
              onClick={handleRefresh}
              title="Làm mới danh sách"
              className="p-2 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-[#0d1527] rounded-3xl border border-zinc-800/80 animate-pulse"
                />
              ))}
            </div>
          ) : membershipPackages.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#0d1527] border border-[#1a2438] text-center space-y-3">
              <Inbox className="w-10 h-10 text-zinc-600 mx-auto" />
              <h3 className="text-sm font-bold text-zinc-300">
                Chưa có gói thẻ hội viên nào đang mở bán
              </h3>
              <p className="text-xs text-zinc-500">
                Vui lòng quay lại sau hoặc liên hệ lễ tân để được tư vấn gói phù hợp.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {membershipPackages.map((pkg) => {
                const isGold = pkg.durationDays >= 365;
                const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
                const displayedBenefits = rawBenefits.slice(0, 3);
                const remainingCount = Math.max(0, rawBenefits.length - 3);

                return (
                  <div
                    key={pkg.id}
                    className={`relative rounded-3xl border p-6 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
                      isGold
                        ? "bg-linear-to-b from-[#101c30] via-[#090f1d] to-[#070b13] border-emerald-500/50 ring-1 ring-emerald-500/20"
                        : "bg-[#0d1527] border-[#1a2438] hover:border-zinc-700"
                    }`}
                  >
                    <div className="space-y-4 flex-1">
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                          <span>Thẻ hội viên</span>
                          <span className="text-zinc-500 lowercase">
                            {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                          </span>
                        </div>
                        <Link
                          href={`/goi-tap/${pkg.id}`}
                          className="hover:text-emerald-400 transition-colors"
                        >
                          <h3 className="text-base font-black text-white leading-tight min-h-11 line-clamp-2">
                            {pkg.name}
                          </h3>
                        </Link>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-baseline gap-1.5 font-mono">
                          <span className="text-2xl font-black text-white">
                            {formatVND(pkg.price)}
                          </span>
                        </div>
                      </div>

                      {/* Hiển thị quyền lợi lấy 100% từ Database */}
                      <div className="space-y-2 pt-2 border-t border-zinc-800/60 min-h-24">
                        {displayedBenefits.length > 0 ? (
                          displayedBenefits.map((benefit, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-zinc-400">
                              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{benefit}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-zinc-500 italic pt-1">
                            Gói hiện tại chưa có đặc quyền đi kèm
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer của thẻ */}
                    <div className="space-y-3 pt-2">
                      <div className="h-4 flex items-center justify-center">
                        {remainingCount > 0 ? (
                          <Link
                            href={`/goi-tap/${pkg.id}`}
                            className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
                          >
                            <span>+ xem thêm {remainingCount} đặc quyền khác</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-[11px] text-zinc-600"></span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/goi-tap/${pkg.id}`}
                          className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 text-center bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/50 text-zinc-300 hover:text-white"
                        >
                          <span>Chi tiết</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>

                        <Link
                          href={`/goi-tap/${pkg.id}`}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 text-center ${
                            isGold
                              ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-extrabold shadow-lg shadow-emerald-500/20"
                              : "bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                          }`}
                        >
                          <span>Đăng ký</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. PT PACKAGES SECTION (DỮ LIỆU THẬT TỪ DATABASE 100%) */}
      {(activeTab === "all" || activeTab === "pt") && (
        <div className="space-y-6 pt-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                Gói Tập Huấn Luyện Viên Cá Nhân (PT 1-kèm-1)
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Lộ trình kèm cặp chuyên biệt với huấn luyện viên giúp tối đa hóa kết quả hình thể
              </p>
            </div>
            <button
              onClick={handleRefresh}
              title="Làm mới danh sách gói PT"
              className="p-2 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-[#0d1527] rounded-3xl border border-zinc-800/80 animate-pulse"
                />
              ))}
            </div>
          ) : ptPackages.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#0d1527] border border-[#1a2438] text-center space-y-3">
              <Inbox className="w-10 h-10 text-zinc-600 mx-auto" />
              <h3 className="text-sm font-bold text-zinc-300">
                Hiện chưa có gói tập cùng Huấn luyện viên nào mở bán
              </h3>
              <p className="text-xs text-zinc-500">
                Phòng gym đang cập nhật các gói lộ trình PT mới. Vui lòng quay lại sau.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ptPackages.map((pkg) => (
                <PTPackageCard key={pkg.id} pkg={pkg} formatVND={formatVND} onSelect={(p) => setSelectedPTPackage(p)} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Chọn Huấn luyện viên cho Gói PT */}
      <SelectTrainerModal
        isOpen={!!selectedPTPackage}
        onClose={() => setSelectedPTPackage(null)}
        packageItem={selectedPTPackage}
        formatVND={formatVND}
      />
    </div>
  );
}
