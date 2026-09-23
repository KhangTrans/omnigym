"use client";

import React, { useState, useEffect } from "react";
import GymHeroBanner from "./components/GymHeroBanner";
import GymNavTabs, { ClientGymTabType } from "./components/GymNavTabs";
import GymOverviewTab from "./components/GymOverviewTab";
import GymZonesTab from "./components/GymZonesTab";
import GymEquipmentTab from "./components/GymEquipmentTab";
import GymScheduleTab from "./components/GymScheduleTab";
import GymCoachesTab from "./components/GymCoachesTab";
import GymRulesTab from "./components/GymRulesTab";
import GymLocationTab from "./components/GymLocationTab";
import GymReviewsTab from "./components/GymReviewsTab";
import BookingTrialModal from "./components/BookingTrialModal";
import ReviewModal from "./components/ReviewModal";
import ZoneDetailDrawer from "./components/ZoneDetailDrawer";
import CoachDetailDrawer from "./components/CoachDetailDrawer";

export default function GymInformationPage() {
  const [activeTab, setActiveTab] = useState<ClientGymTabType>("overview");
  const [selectedZone, setSelectedZone] = useState<any | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);
  const [isBookingTrialOpen, setIsBookingTrialOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Dynamic Gym Data fetched from database via API
  const [gymInfo, setGymInfo] = useState({
    name: "OmniGym Fitness & Yoga Center",
    slogan: "Nâng tầm thể lực - Bứt phá mọi giới hạn",
    established: "2024",
    totalArea: "2,500 m²",
    rating: "5.0",
    totalReviews: 0,
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    hotline: "1900 8899",
    phone: "0292 388 9988",
    email: "contact@omnigym.vn",
    status: "Đang mở cửa",
    hoursText: "05:30 - 22:00 (Hàng ngày)",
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
                  ? `${d.operatingHours.weekdayOpen} - ${d.operatingHours.weekdayClose} (Hàng ngày)`
                  : prev.hoursText,
              operatingHours: d.operatingHours || {},
              totalReviews: Array.isArray(d.reviews) ? d.reviews.length : prev.totalReviews,
            }));

            if (Array.isArray(d.workoutZones)) setWorkoutZones(d.workoutZones);
            if (Array.isArray(d.amenities)) setAmenities(d.amenities);
            if (Array.isArray(d.gallery)) setGallery(d.gallery);
            if (Array.isArray(d.rules)) setRules(d.rules);
            if (Array.isArray(d.trainers)) setCoaches(d.trainers);
            if (Array.isArray(d.reviews)) setReviewsList(d.reviews);
          }
        }
      } catch (err) {
        console.warn("Không thể tải thông tin phòng gym:", err);
      }
    };
    fetchGym();
  }, []);

  const handleAddReview = (newRev: { name: string; rating: number; comment: string; serviceTag: string }) => {
    const revObj = {
      id: Date.now().toString(),
      user: newRev.name,
      rating: newRev.rating,
      comment: newRev.comment,
      tag: newRev.serviceTag,
      date: new Date().toLocaleDateString("vi-VN"),
      tier: "Hội viên trải nghiệm",
    };
    setReviewsList((prev) => [revObj, ...prev]);
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-7xl mx-auto pb-16 relative">
      {/* 1. HERO BANNER */}
      <GymHeroBanner
        gymInfo={gymInfo}
        onOpenBooking={() => setIsBookingTrialOpen(true)}
        onOpenReview={() => setIsReviewModalOpen(true)}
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
          onOpenReviewModal={() => setIsReviewModalOpen(true)}
        />
      )}

      {/* 4. MODALS & DRAWERS */}
      <BookingTrialModal
        isOpen={isBookingTrialOpen}
        onClose={() => setIsBookingTrialOpen(false)}
      />

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitReview={handleAddReview}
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
