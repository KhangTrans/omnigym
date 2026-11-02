"use client";

import React, { useState } from "react";
import {
  Layers,
  Dumbbell,
  Sparkles,
  HeartPulse,
  Camera,
  ChevronRight,
  Phone,
  MapPin,
  Navigation,
  Car,
  Flame,
  Lock,
  Coffee,
  Wifi,
  CheckCircle2,
} from "lucide-react";

import GymImageCarousel from "./GymImageCarousel";

interface GymOverviewTabProps {
  gymInfo: {
    name: string;
    slogan: string;
    address: string;
    hotline: string;
    phone: string;
    email: string;
    totalArea: string;
    established: string;
  };
  workoutZones: any[];
  gallery: any[];
  amenities?: any[];
  onSelectZone: (zone: any) => void;
  onOpenBooking: () => void;
}

export default function GymOverviewTab({
  gymInfo,
  workoutZones,
  gallery,
  amenities = [],
  onSelectZone,
  onOpenBooking,
}: GymOverviewTabProps) {
  const [galleryFilter, setGalleryFilter] = useState("all");

  const filterTags = [
    { id: "all", label: "All" },
    ...Array.from(new Set(workoutZones.map(z => z.tag).filter(Boolean))).map(tag => {
      const labels: Record<string, string> = {
        weights: "Free Weights",
        cardio: "Cardio View",
        studio: "Yoga Studio",
        recovery: "Sauna & Spa",
        "ai-lab": "InBody & AI Lab",
        lounge: "Lounge Bar",
      };
      return { id: tag, label: labels[tag] || tag };
    }),
  ];

  const displayedZones = workoutZones.filter(
    (z) => galleryFilter === "all" || z.tag === galleryFilter
  );

  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-4 h-4 text-emerald-400" />;
      case "flame":
        return <Flame className="w-4 h-4 text-orange-400" />;
      case "heartPulse":
        return <HeartPulse className="w-4 h-4 text-rose-400" />;
      case "lock":
        return <Lock className="w-4 h-4 text-amber-400" />;
      case "car":
        return <Car className="w-4 h-4 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-4 h-4 text-amber-400" />;
      case "wifi":
        return <Wifi className="w-4 h-4 text-cyan-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
    }
  };

  const defaultAmenitiesList = [
    { id: "1", name: "Free Car & Motorbike Parking", description: "24/7 security guard, covered parking area with surveillance cameras", icon: "car" },
    { id: "2", name: "Smart FaceID & PIN Lockers", description: "High-security digital access with individual smart locks", icon: "lock" },
    { id: "3", name: "Himalayan Salt Sauna & Steam Rooms", description: "Supports muscle recovery, relaxation and post-workout detoxification", icon: "flame" },
    { id: "4", name: "Medical-Grade InBody 770 Body Composition", description: "Complimentary monthly body fat, muscle and water scans for members", icon: "heartPulse" },
    { id: "5", name: "Complimentary Workout Towels & Alkaline Water", description: "Sterilized soft towels provided at front desk every visit", icon: "coffee" },
    { id: "6", name: "High-Speed 500Mbps Floor-Wide Wi-Fi", description: "Stable connection for streaming music and workout tracking apps", icon: "wifi" },
  ];

  const displayAmenities =
    amenities && amenities.length > 0
      ? amenities.filter((a: any) => a.enabled !== false).slice(0, 6)
      : defaultAmenitiesList;

  return (
    <div className="space-y-6">
      {/* 4 Feature Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: `${gymInfo.totalArea || "2,500 m²"} Workout Space`,
            desc: "Spacious open floor layout with 6m high ceilings and 100% fresh air circulation.",
            icon: <Layers className="w-4 h-4 text-emerald-400" />,
            badge: "Facility",
          },
          {
            title: "100% Olympic Standard Machines",
            desc: "Authentic Technogym (Italy), Eleiko, and Life Fitness imported equipment.",
            icon: <Dumbbell className="w-4 h-4 text-blue-400" />,
            badge: "Equipment",
          },
          {
            title: "Smart Fitness Ecosystem",
            desc: "FaceID check-in, InBody 770 scanning, and digital physical progress tracking.",
            icon: <CheckCircle2 className="w-4 h-4 text-amber-400" />,
            badge: "Technology",
          },
          {
            title: "Standard Therapy & Recovery",
            desc: "Himalayan salt sauna, recovery plunge baths, and full-service shower facilities.",
            icon: <HeartPulse className="w-4 h-4 text-rose-400" />,
            badge: "Recovery",
          },
        ].map((feat, idx) => (
          <div
            key={idx}
            className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-[#090d14] border border-white/[0.07] rounded-lg">
                {feat.icon}
              </div>
              <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider px-2 py-0.5 bg-[#090d14] rounded-md border border-white/[0.07]">
                {feat.badge}
              </span>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {feat.title}
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{feat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Top Image Carousel */}
      <GymImageCarousel gallery={gallery} workoutZones={workoutZones} />

      {/* 3. Photo Gallery */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-400" /> Live Training Spaces & Facility
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Authentic gallery and facility environments at {gymInfo.name}
            </p>
          </div>

          {filterTags.length > 1 && (
            <div className="flex flex-wrap gap-1 bg-[#090d14] p-1 rounded-lg border border-white/[0.08] text-xs">
              {filterTags.map((flt) => (
                <button
                  key={flt.id}
                  onClick={() => setGalleryFilter(flt.id)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer font-medium ${
                    galleryFilter === flt.id
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {displayedZones.map((zone) => (
            <div
              key={zone.id}
              onClick={() => onSelectZone(zone)}
              className="group relative rounded-xl overflow-hidden border border-white/[0.07] bg-[#090d14] cursor-pointer hover:border-white/20 transition-all duration-200"
            >
              <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                <img
                  src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                  alt={zone.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                {zone.area && (
                  <span className="absolute top-3 left-3 px-2 py-0.5 bg-black/70 backdrop-blur-md border border-white/10 text-white rounded text-[10px] font-medium">
                    {zone.area}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-sm text-white group-hover:text-emerald-400 transition-colors">
                  {zone.name}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {zone.description}
                </p>
                <div className="pt-1 flex items-center justify-between text-xs font-medium text-emerald-400">
                  <span>Explore Zone</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Services & Amenities Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-semibold text-white leading-snug flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Comprehensive Gym Amenities & Services
            </h3>
            <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
              All services and amenities below are complimentary and unlimited throughout your membership at {gymInfo.name}.
            </p>
          </div>

          {/* Grid of Amenities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayAmenities.map((item: any, idx: number) => (
              <div
                key={item.id || idx}
                className="flex items-start gap-3 p-3 bg-[#090d14] rounded-xl border border-white/[0.07] hover:border-white/15 transition-all"
              >
                <div className="p-2 bg-[#111622] rounded-lg border border-white/[0.07] shrink-0">
                  {renderAmenityIcon(item.icon)}
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold text-white">{item.name}</h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] text-xs">
            <span className="text-[11px] text-zinc-400">
              Amenities are synchronized and maintained with daily scheduled quality checks.
            </span>
            <button
              onClick={onOpenBooking}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Register for Free Trial</span>
            </button>
          </div>
        </div>

        {/* Quick Contact Box */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" /> 24/7 Support Desk
            </h4>
            <div className="space-y-2 text-xs text-zinc-300">
              <div className="flex items-center justify-between p-2.5 bg-[#090d14] rounded-lg border border-white/[0.07]">
                <span className="text-zinc-400">Consultation hotline:</span>
                <strong className="text-emerald-400 font-mono text-sm tabular-nums">{gymInfo.hotline}</strong>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-[#090d14] rounded-lg border border-white/[0.07]">
                <span className="text-zinc-400">Front desk:</span>
                <strong className="text-white font-mono tabular-nums">{gymInfo.phone}</strong>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-[#090d14] rounded-lg border border-white/[0.07]">
                <span className="text-zinc-400">Support email:</span>
                <strong className="text-white truncate max-w-[180px]">{gymInfo.email}</strong>
              </div>
            </div>
          </div>

          <a
            href={`tel:${gymInfo.hotline}`}
            className="w-full py-2.5 bg-[#090d14] hover:bg-white/[0.04] border border-white/[0.08] text-zinc-200 hover:text-white font-medium text-xs rounded-lg text-center flex items-center justify-center gap-1.5 transition-all"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Call Hotline Now</span>
          </a>
        </div>
      </div>

      {/* Interactive Google Maps Section */}
      <div id="gym-map" className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-400" /> Gym Location & Map
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Google Maps navigation and directions to {gymInfo.name}
            </p>
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
              gymInfo.address || "OmniGym Can Tho"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all shrink-0 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" /> Get Directions on Google Maps
          </a>
        </div>

        {/* Embedded Live Map */}
        <div className="relative h-72 sm:h-96 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14]">
          <iframe
            title="Google Maps Location Overview"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(
              gymInfo.address || "OmniGym Can Tho"
            )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
          />
        </div>

        {/* Quick Location Points */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-1">
            <span className="text-[10px] font-medium uppercase text-zinc-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Official Address
            </span>
            <p className="font-medium text-white leading-relaxed">{gymInfo.address}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-1">
            <span className="text-[10px] font-medium uppercase text-zinc-400 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> Reception Hotline
            </span>
            <p className="font-mono font-semibold text-emerald-400 text-sm tabular-nums">{gymInfo.hotline}</p>
            <p className="text-[10px] text-zinc-500">Assistance with directions & parking</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-1">
            <span className="text-[10px] font-medium uppercase text-zinc-400 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-emerald-400" /> Parking Amenities
            </span>
            <p className="font-medium text-white">Free Car & Motorbike Parking</p>
            <p className="text-[10px] text-zinc-500">24/7 security guard & CCTV surveillance</p>
          </div>
        </div>
      </div>
    </div>
  );
}