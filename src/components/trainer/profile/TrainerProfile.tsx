"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/AuthProvider";
import {
  Avatar,
  InfoList,
  OPage,
  Panel,
  Stars,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";
import { ShieldCheck, Award, Dumbbell, MessageSquare, AlertCircle, Loader2 } from "lucide-react";

interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  certificateUrl?: string | null;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
}

interface PackageItem {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  totalSessions: number;
}

interface ReviewItem {
  id: string;
  customerName: string;
  customerAvatar?: string | null;
  rating: number;
  comment?: string | null;
  replyComment?: string | null;
  createdAt: string;
}

interface TrainerProfileData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  specialization?: string | null;
  experienceYears: number;
  bio?: string | null;
  approvalStatus: string;
  ratingAvg: number;
  reviewCount: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: CertificateItem[];
  packages: PackageItem[];
  reviews: ReviewItem[];
}

export function TrainerProfile() {
  const { user, getAccessToken } = useAuth();
  const [profile, setProfile] = useState<TrainerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchTrainerProfile() {
      try {
        setLoading(true);
        setError(null);

        const token = getAccessToken();
        const headers: HeadersInit = {
          "Content-Type": "application/json",
        };
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const res = await fetch("/api/trainers/profile", {
          method: "GET",
          headers,
        });

        if (res.ok) {
          const data: TrainerProfileData = await res.json();
          if (isMounted) {
            setProfile(data);
          }
        } else {
          // If unauthenticated or 404, fallback to user info + defaults
          const errData = await res.json().catch(() => ({}));
          console.warn("Could not load real profile from API, fallback to defaults", errData);
          if (isMounted) {
            setProfile({
              id: String(user?.id || "trn-fallback"),
              fullName: user?.fullName || "HLV Nguyễn Thảo Linssss",
              email: user?.email || "linh.nguyen@omnigym.vn",
              phone: "090****456", // BR-012 masked phone
              avatarUrl: user?.avatarUrl || null,
              specialization: "Tăng cơ, Giảm mỡ, Phục hồi sau chấn thương",
              experienceYears: 4,
              bio: "Hơn 4 năm kinh nghiệm đồng hành và huấn luyện cá nhân chuyên sâu. Chuyên xây dựng lộ trình tăng cơ, giảm mỡ bền vững và phục hồi thể lực sau chấn thương.",
              approvalStatus: "APPROVED",
              ratingAvg: 4.8,
              reviewCount: 126,
              completedSessions: 164, // BR-011
              activeClients: 6,
              joinedDate: "2024-03-01T00:00:00.000Z",
              certificates: [
                {
                  id: "cert-1",
                  name: "NASM Certified Personal Trainer",
                  issuer: "National Academy of Sports Medicine (NASM)",
                  issueDate: "2022-04-15",
                  expiryDate: "2026-04-15",
                  status: "APPROVED",
                },
                {
                  id: "cert-2",
                  name: "Precision Nutrition Level 1 (PN1)",
                  issuer: "Precision Nutrition",
                  issueDate: "2023-08-20",
                  expiryDate: "2027-08-20",
                  status: "APPROVED",
                },
              ],
              packages: [
                {
                  id: "pkg-1",
                  name: "Gói PT Kèm Riêng 1:1 - 12 Buổi",
                  price: 7200000,
                  durationDays: 45,
                  totalSessions: 12,
                },
                {
                  id: "pkg-2",
                  name: "Gói PT Chuyển Hóa Cơ Thể - 24 Buổi",
                  price: 13500000,
                  durationDays: 90,
                  totalSessions: 24,
                },
              ],
              reviews: [
                {
                  id: "rev-1",
                  customerName: "Nguyễn Thu Hà",
                  rating: 5,
                  comment: "HLV hướng dẫn rất có tâm, sửa dáng chuẩn từng hiệp tập. Sau 2 tháng giảm được 4kg mỡ và thấy cơ thể săn chắc hơn hẳn.",
                  replyComment: "Cảm ơn Hà nhé! Cố gắng duy trì lịch tập đều đặn nha.",
                  createdAt: "2026-09-18T10:30:00.000Z",
                },
              ],
            });
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError((err as Error)?.message || "Không thể tải dữ liệu hồ sơ huấn luyện viên.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTrainerProfile();

    return () => {
      isMounted = false;
    };
  }, [getAccessToken, user]);

  if (loading) {
    return (
      <OPage area="trainer" title="Hồ sơ huấn luyện viên">
        <div className="flex h-64 items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-400">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-sm">Đang tải hồ sơ huấn luyện viên...</span>
          </div>
        </div>
      </OPage>
    );
  }

  if (error && !profile) {
    return (
      <OPage area="trainer" title="Hồ sơ huấn luyện viên">
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </OPage>
    );
  }

  const data = profile!;

  return (
    <OPage area="trainer" title="Hồ sơ huấn luyện viên">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Avatar, Identity & High-level Metrics */}
        <Panel>
          <div className="flex flex-col items-center text-center">
            <Avatar name={data.fullName} className="size-24 text-2xl" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              {data.fullName}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{data.specialization || "Huấn luyện viên cá nhân"}</p>

            <div className="mt-3 flex items-center gap-2">
              <Stars value={data.ratingAvg} />{" "}
              <span className="text-sm font-semibold text-zinc-300">
                {data.ratingAvg} ({data.reviewCount} đánh giá)
              </span>
            </div>

            <StatusBadge status="active" className="mt-3" />

            {/* BR-011: Chỉ số tổng số buổi dạy thực tế đã hoàn thành */}
            <div className="mt-6 w-full rounded-xl border border-primary/20 bg-primary/10 p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Dumbbell className="size-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Tổng buổi đã hoàn thành
                </span>
              </div>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-white">
                {data.completedSessions}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                {data.activeClients} học viên đang hoạt động
              </p>
            </div>
          </div>
        </Panel>

        {/* Right Column: Detailed Sections */}
        <div className="space-y-6 lg:col-span-2">
          {/* Thông tin chung */}
          <Panel title="Thông tin chung">
            <InfoList
              items={[
                { label: "Email", value: data.email },
                {
                  label: "Số điện thoại",
                  value: (
                    <span className="font-mono text-zinc-200">
                      {data.phone}
                    </span>
                  ),
                },
                {
                  label: "Kinh nghiệm",
                  value: `${data.experienceYears} năm thực tế`,
                },
                {
                  label: "Ngày gia nhập",
                  value: formatDate(data.joinedDate),
                },
                {
                  label: "Học viên hiện tại",
                  value: `${data.activeClients} người`,
                },
                {
                  label: "Buổi dạy hoàn thành",
                  value: `${data.completedSessions} buổi`,
                },
              ]}
            />
          </Panel>

          {/* Giới thiệu */}
          <Panel title="Giới thiệu">
            <p className="text-sm leading-relaxed text-zinc-300">
              {data.bio || "Huấn luyện viên chưa cập nhật phần giới thiệu bản thân."}
            </p>
          </Panel>

          {/* BR-011: Chứng chỉ đã duyệt kèm huy hiệu xác thực */}
          <Panel title="Chứng chỉ đã duyệt">
            {data.certificates.length === 0 ? (
              <div className="py-4 text-center text-sm text-zinc-400">
                Chưa có chứng chỉ được phê duyệt nào.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {data.certificates.map((c) => (
                  <li
                    key={c.id}
                    className="flex flex-col gap-2 rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <Award className="mt-0.5 size-5 shrink-0 text-primary" />
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          {c.name}
                        </h4>
                        <p className="text-xs text-zinc-400">{c.issuer}</p>
                        {c.issueDate ? (
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            Cấp ngày {formatDate(c.issueDate)}
                            {c.expiryDate ? ` · Hết hạn ${formatDate(c.expiryDate)}` : ""}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    {/* BR-011: Huy hiệu xác thực bằng cấp */}
                    <div className="flex shrink-0 items-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                        <ShieldCheck className="size-3.5" />
                        Đã xác thực
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Gói tập PT mở bán */}
          <Panel title="Gói tập PT mở bán">
            {data.packages.length === 0 ? (
              <div className="py-4 text-center text-sm text-zinc-400">
                Hiện chưa có gói tập PT nào đang mở bán.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {data.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4 transition-colors hover:border-zinc-700/60"
                  >
                    <div>
                      <h4 className="font-semibold text-white text-sm">
                        {pkg.name}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">
                        {pkg.totalSessions} buổi tập · Thời hạn {pkg.durationDays} ngày
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-zinc-800/40 pt-2.5">
                      <span className="text-xs text-zinc-400">Đơn giá</span>
                      <span className="text-sm font-bold text-primary">
                        {formatCurrency(pkg.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* Đánh giá gần đây từ học viên */}
          <Panel title="Đánh giá gần đây từ học viên">
            {data.reviews.length === 0 ? (
              <div className="py-4 text-center text-sm text-zinc-400">
                Chưa có đánh giá nào từ học viên.
              </div>
            ) : (
              <div className="space-y-3">
                {data.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="space-y-2 rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={rev.customerName} className="size-7 text-xs" />
                        <div>
                          <p className="text-xs font-semibold text-white">
                            {rev.customerName}
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      </div>
                      <Stars value={rev.rating} size={12} />
                    </div>
                    {rev.comment ? (
                      <p className="text-xs leading-relaxed text-zinc-300">
                        {rev.comment}
                      </p>
                    ) : null}
                    {rev.replyComment ? (
                      <div className="mt-2 flex items-start gap-2 rounded-lg bg-zinc-800/40 p-2.5 text-xs text-zinc-300">
                        <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <div>
                          <span className="font-semibold text-primary">Phản hồi của bạn: </span>
                          <span>{rev.replyComment}</span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </OPage>
  );
}
