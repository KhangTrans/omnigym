"use client";

import React, { useState, useEffect, useCallback } from "react";
import GymHeroBanner from "@/components/customer/gym-info/GymHeroBanner";
import GymNavTabs, { ClientGymTabType } from "@/components/customer/gym-info/GymNavTabs";
import GymOverviewTab from "@/components/customer/gym-info/GymOverviewTab";
import GymZonesTab from "@/components/customer/gym-info/GymZonesTab";
import GymEquipmentTab from "@/components/customer/gym-info/GymEquipmentTab";
import GymScheduleTab from "@/components/customer/gym-info/GymScheduleTab";
import GymCoachesTab from "@/components/customer/gym-info/GymCoachesTab";
import GymRulesTab from "@/components/customer/gym-info/GymRulesTab";
import GymLocationTab from "@/components/customer/gym-info/GymLocationTab";
import GymReviewsTab from "@/components/customer/gym-info/GymReviewsTab";
import BookingTrialModal from "@/components/customer/gym-info/BookingTrialModal";
import ReviewModal from "@/components/customer/gym-info/ReviewModal";
import ZoneDetailDrawer from "@/components/customer/gym-info/ZoneDetailDrawer";
import CoachDetailDrawer from "@/components/customer/gym-info/CoachDetailDrawer";
import { useAuth } from "@/app/AuthProvider";

export default function GymInformationPage() {
  const { user, isSignedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<ClientGymTabType>("overview");
  const [selectedZone, setSelectedZone] = useState<any | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);
  const [isBookingTrialOpen, setIsBookingTrialOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewToEdit, setReviewToEdit] = useState<any | null>(null);
  const [reviewModalMode, setReviewModalMode] = useState<"create" | "edit">("create");

  // Dynamic Gym Data fetched from database via API
  const [gymInfo, setGymInfo] = useState({
    name: "OmniGym Fitness & Yoga Center",
    slogan: "Elevate Fitness - Break Every Limit",
    established: "2024",
    totalArea: "2,500 m²",
    rating: "5.0",
    totalReviews: 0,
    address: "123 3/2 Street, Xuan Khanh Ward, Ninh Kieu District, Can Tho City",
    hotline: "1900 8899",
    phone: "0292 388 9988",
    email: "contact@omnigym.vn",
    status: "Open Now",
    hoursText: "05:30 - 22:00 (Daily)",
    currentOccupancy: 86,
    maxCapacity: 350,
    temp: "22°C",
    operatingHours: {} as any,
  });

  const [workoutZones, setWorkoutZones] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [starDistribution, setStarDistribution] = useState<any[]>([]);

  // Fetch gym reviews from API (UC-10: View Gym Reviews List)
  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch("/api/gym-info/reviews?limit=50");
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          const d = json.data;
          if (Array.isArray(d.reviews)) {
            setReviewsList(d.reviews);
          }
          if (d.summary) {
            setGymInfo((prev) => ({
              ...prev,
              rating: d.summary.averageRating ? String(d.summary.averageRating) : prev.rating,
              totalReviews: d.summary.totalReviews ?? prev.totalReviews,
            }));
            if (Array.isArray(d.summary.starDistribution)) {
              setStarDistribution(d.summary.starDistribution);
            }
          }
        }
      }
    } catch (err) {
      console.warn("Failed to fetch reviews list:", err);
    }
  }, []);

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const res = await fetch("/api/gym-info");
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            const d = json.data;
            setGymInfo((prev) => ({
              ...prev,
              name: d.name || prev.name,
              slogan: d.slogan || prev.slogan,
              established: d.establishedYear ? String(d.establishedYear) : prev.established,
              totalArea: d.totalArea || prev.totalArea,
              address: d.address || prev.address,
              hotline: d.hotline || prev.hotline,
              phone: d.phone || prev.phone,
              email: d.email || prev.email,
              maxCapacity: d.capacity || prev.maxCapacity,
              hoursText:
                d.operatingHours?.weekdayOpen && d.operatingHours?.weekdayClose
                  ? `${d.operatingHours.weekdayOpen} - ${d.operatingHours.weekdayClose} (Daily)`
                  : prev.hoursText,
              operatingHours: d.operatingHours || {},
              totalReviews: Array.isArray(d.reviews) ? d.reviews.length : prev.totalReviews,
            }));

            if (Array.isArray(d.workoutZones)) setWorkoutZones(d.workoutZones);
            if (Array.isArray(d.amenities)) setAmenities(d.amenities);
            if (Array.isArray(d.gallery)) setGallery(d.gallery);
            if (Array.isArray(d.rules)) setRules(d.rules);
            if (Array.isArray(d.trainers)) setCoaches(d.trainers);
          }
        }
      } catch (err) {
        console.warn("Failed to fetch gym info:", err);
      }
    };
    fetchGym();
    fetchReviews();
  }, [fetchReviews]);

  const userExistingReview = user
    ? reviewsList.find(
        (r) =>
          (user.id && (
            r.customerId === user.id ||
            r.cusId === user.id ||
            r.userId === user.id ||
            r.accId === user.id ||
            String(r.customerId || "").toLowerCase() === String(user.id).toLowerCase()
          )) ||
          (user.fullName && r.user === user.fullName) ||
          (user.customerCode && r.customerCode === user.customerCode)
      )
    : null;

  const handleOpenCreateReview = () => {
    if (userExistingReview) {
      handleOpenEditReview(userExistingReview);
      return;
    }
    setReviewToEdit(null);
    setReviewModalMode("create");
    setIsReviewModalOpen(true);
  };

  const handleHeroBannerReviewClick = () => {
    setActiveTab("reviews");
    setTimeout(() => {
      const el = document.getElementById("gym-reviews-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 50);

    if (userExistingReview) {
      handleOpenEditReview(userExistingReview);
    } else {
      handleOpenCreateReview();
    }
  };

  const handleOpenEditReview = (review: any) => {
    setReviewToEdit(review);
    setReviewModalMode("edit");
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (reviewData: { rating: number; comment?: string }) => {
    if (!isSignedIn) {
      return {
        success: false,
        error: "Please log in with a Member (Customer) account to submit a gym review.",
      };
    }

    if (user?.role !== "CUSTOMER") {
      return {
        success: false,
        error: "Gym review feature is exclusively available to Member (Customer) accounts.",
      };
    }

    const token = localStorage.getItem("omnigym_token") || localStorage.getItem("accessToken");
    if (!token) {
      return {
        success: false,
        error: "Your session has expired. Please log in again.",
      };
    }

    try {
      const url =
        reviewModalMode === "edit" && reviewToEdit?.id
          ? `/api/gym-info/reviews/${reviewToEdit.id}`
          : "/api/gym-info/reviews";
      const method = reviewModalMode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        return {
          success: false,
          error: data?.message || "Ineligible to review or system error occurred.",
        };
      }

      // Tải lại danh sách đánh giá và thông tin điểm trung bình mới nhất
      await fetchReviews();
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || "Server connection error. Please try again.",
      };
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-7xl mx-auto pb-16 relative">
      {/* 1. HERO BANNER */}
      <GymHeroBanner
        gymInfo={gymInfo}
        onOpenBooking={() => setIsBookingTrialOpen(true)}
        onOpenReview={handleHeroBannerReviewClick}
        hasReviewed={Boolean(userExistingReview)}
      />

      {/* 2. NAVIGATION TABS */}
      <GymNavTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        reviewsCount={reviewsList.length}
      />

      {/* 3. TAB CONTENTS */}
      {activeTab === "overview" && (
        <GymOverviewTab
          gymInfo={gymInfo}
          workoutZones={workoutZones}
          gallery={gallery}
          amenities={amenities}
          onSelectZone={(z) => setSelectedZone(z)}
          onOpenBooking={() => setIsBookingTrialOpen(true)}
        />
      )}

      {activeTab === "zones" && (
        <GymZonesTab
          workoutZones={workoutZones}
          amenities={amenities}
          onSelectZone={(z) => setSelectedZone(z)}
          onOpenBooking={() => setIsBookingTrialOpen(true)}
        />
      )}

      {activeTab === "equipment" && <GymEquipmentTab />}

      {activeTab === "schedule" && (
        <GymScheduleTab operatingHours={gymInfo.operatingHours} />
      )}

      {activeTab === "coaches" && (
        <GymCoachesTab
          coaches={coaches}
          onSelectCoach={(c) => setSelectedCoach(c)}
        />
      )}

      {activeTab === "rules" && <GymRulesTab rules={rules} />}

      {activeTab === "location" && <GymLocationTab gymInfo={gymInfo} />}

      {activeTab === "reviews" && (
        <GymReviewsTab
          rating={gymInfo.rating}
          totalReviews={reviewsList.length}
          reviews={reviewsList}
          onOpenReviewModal={handleOpenCreateReview}
          onOpenEditModal={handleOpenEditReview}
          currentUserId={user?.id}
          currentUser={user}
          starDistribution={starDistribution}
        />
      )}

      {/* 4. MODALS & DRAWERS */}
      <BookingTrialModal
        isOpen={isBookingTrialOpen}
        onClose={() => setIsBookingTrialOpen(false)}
      />

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setReviewToEdit(null);
        }}
        onSubmitReview={handleSubmitReview}
        initialData={
          reviewToEdit
            ? {
                id: reviewToEdit.id,
                rating: reviewToEdit.rating,
                comment: reviewToEdit.comment,
                editCount: reviewToEdit.editCount || 0,
                remainingEdits: Math.max(0, 2 - (reviewToEdit.editCount || 0)),
              }
            : null
        }
        mode={reviewModalMode}
      />

      <ZoneDetailDrawer
        zone={selectedZone}
        onClose={() => setSelectedZone(null)}
        onBookZone={() => setIsBookingTrialOpen(true)}
      />

      <CoachDetailDrawer
        coach={selectedCoach}
        onClose={() => setSelectedCoach(null)}
        onBookCoach={() => setIsBookingTrialOpen(true)}
      />
    </div>
  );
}
