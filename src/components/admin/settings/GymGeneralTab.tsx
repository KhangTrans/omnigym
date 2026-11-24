"use client";

import React from "react";
import { Building2, MapPin, Phone, Mail, Globe, Share2 } from "lucide-react";
import GymHoursTab from "./GymHoursTab";
import GymRulesTab from "./GymRulesTab";

interface GymGeneralTabProps {
  gymData: {
    name: string;
    slogan: string;
    description: string;
    address: string;
    mapEmbedUrl: string;
    hotline: string;
    phone: string;
    email: string;
    website: string;
    facebook: string;
    instagram: string;
    totalArea: string;
    establishedYear: string;
    capacity: string;
  };
  setGymData: React.Dispatch<React.SetStateAction<any>>;
  hours: {
    weekdayOpen: string;
    weekdayClose: string;
    weekendOpen: string;
    weekendClose: string;
    peakHoursMorning: string;
    peakHoursEvening: string;
    holidayNote: string;
  };
  setHours: React.Dispatch<React.SetStateAction<any>>;
  rules: string[];
  newRule: string;
  setNewRule: React.Dispatch<React.SetStateAction<string>>;
  onAddRule: () => void;
  onDeleteRule: (index: number) => void;
}

export default function GymGeneralTab({
  gymData,
  setGymData,
  hours,
  setHours,
  rules,
  newRule,
  setNewRule,
  onAddRule,
  onDeleteRule,
}: GymGeneralTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Brand Profile */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            Brand Profile
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Gym Name</label>
              <input
                type="text"
                value={gymData.name}
                onChange={e => setGymData({ ...gymData, name: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Slogan / Tagline</label>
              <input
                type="text"
                value={gymData.slogan}
                onChange={e => setGymData({ ...gymData, slogan: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">General Overview & Description</label>
            <textarea
              rows={4}
              value={gymData.description}
              onChange={e => setGymData({ ...gymData, description: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/[0.07]">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Total Floor Area</label>
              <input
                type="text"
                value={gymData.totalArea}
                onChange={e => setGymData({ ...gymData, totalArea: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Established Year</label>
              <input
                type="text"
                value={gymData.establishedYear}
                onChange={e => setGymData({ ...gymData, establishedYear: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Max Capacity</label>
              <input
                type="text"
                value={gymData.capacity}
                onChange={e => setGymData({ ...gymData, capacity: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>
        </div>

        <GymRulesTab
          rules={rules}
          newRule={newRule}
          setNewRule={setNewRule}
          onAddRule={onAddRule}
          onDeleteRule={onDeleteRule}
        />

        {/* Address Card & Map Preview */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              Interactive Center Location Map
            </h3>
            <span className="text-[11px] text-zinc-400">Live preview embedded from Google Maps</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Detailed Address</label>
              <input type="text" value={gymData.address} onChange={e => setGymData({ ...gymData, address: e.target.value })} className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-medium text-zinc-400">Google Maps Embed Link</label>
              <div className="flex gap-2">
                <input type="text" value={gymData.mapEmbedUrl} onChange={e => setGymData({ ...gymData, mapEmbedUrl: e.target.value })} className="min-w-0 flex-1 bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30" />
                <a href={gymData.mapEmbedUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gymData.address)}`} target="_blank" rel="noreferrer" className="shrink-0 px-3.5 py-2 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-medium rounded-lg text-zinc-300 flex items-center gap-1.5 transition-colors">
                  <Share2 className="w-3.5 h-3.5" /> Open Maps
                </a>
              </div>
            </div>
          </div>
          <div className="rounded-lg overflow-hidden border border-white/[0.07] h-64 bg-[#090d14] relative">
            <iframe
              title="Google Maps Preview"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(gymData.address || "OmniGym Fitness Center")}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      </div>

      {/* Contact Column */}
      <div className="space-y-6">
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-400" />
            Contact Information
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> Support Hotline
              </label>
              <input
                type="text"
                value={gymData.hotline}
                onChange={e => setGymData({ ...gymData, hotline: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-zinc-500" /> Front Desk / Reception
              </label>
              <input
                type="text"
                value={gymData.phone}
                onChange={e => setGymData({ ...gymData, phone: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-zinc-500" /> Support Email
              </label>
              <input
                type="email"
                value={gymData.email}
                onChange={e => setGymData({ ...gymData, email: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-zinc-500" /> Official Website
              </label>
              <input
                type="text"
                value={gymData.website}
                onChange={e => setGymData({ ...gymData, website: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Facebook Fanpage</label>
              <input
                type="text"
                value={gymData.facebook}
                onChange={e => setGymData({ ...gymData, facebook: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Instagram</label>
              <input
                type="text"
                value={gymData.instagram}
                onChange={e => setGymData({ ...gymData, instagram: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>
        </div>

        <GymHoursTab hours={hours} setHours={setHours} />

        {/* Live Center Status */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
          <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block">Floor Status</span>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-300">Status:</span>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Open Now
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/[0.07]">
            <span>Active Check-ins:</span>
            <span className="font-semibold text-white tabular-nums">86 members</span>
          </div>
        </div>
      </div>
    </div>
  );
}