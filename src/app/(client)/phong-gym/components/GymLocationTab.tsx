"use client";

import React from "react";
import { MapPin, Navigation, Car, ShieldCheck, Phone, Clock, Mail } from "lucide-react";

interface GymLocationTabProps {
  gymInfo: {
    name: string;
    address: string;
    hotline: string;
    email: string;
    hoursText: string;
  };
}

export default function GymLocationTab({ gymInfo }: GymLocationTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-400" /> Vị trí & Hướng dẫn đường đi
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Tọa lạc tại vị trí trung tâm sầm uất, giao thông thuận tiện với 2 mặt tiền lớn.
            </p>
          </div>

          {/* Interactive Google Map Frame */}
          <div className="relative h-72 sm:h-96 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14]">
            <iframe
              title="Google Maps Location Full"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#090d14] border border-white/[0.07]">
            <div className="space-y-0.5">
              <span className="text-[10px] font-medium uppercase text-emerald-400 tracking-wider">Điểm đến</span>
              <p className="text-xs text-white font-medium">
                {gymInfo.name} - {gymInfo.address}
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all shrink-0 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" /> Chỉ đường Google Maps
            </a>
          </div>

          {/* Parking details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-1.5">
              <h3 className="font-semibold text-xs text-white flex items-center gap-2">
                <Car className="w-4 h-4 text-emerald-400" /> Bãi đỗ xe ô tô
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Sức chứa hơn 40 ô tô có mái che, bảo vệ hướng dẫn đỗ xe miễn phí cho hội viên.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-1.5">
              <h3 className="font-semibold text-xs text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Bãi đỗ xe máy thông minh
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Quẹt thẻ từ tự động, hệ thống camera AI an ninh 24/24 giám sát tài sản an toàn.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Contact summary */}
        <div className="space-y-6">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" /> Thông tin tiếp đón
            </h3>
            <div className="space-y-3.5 text-xs text-zinc-300">
              <div className="space-y-1">
                <span className="text-zinc-500 block text-[10px] uppercase font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Địa chỉ chính thức:
                </span>
                <p className="font-medium text-white">{gymInfo.address}</p>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 block text-[10px] uppercase font-medium flex items-center gap-1">
                  <Phone className="w-3 h-3" /> Hotline 24/7:
                </span>
                <p className="font-mono font-semibold text-emerald-400 text-sm tabular-nums">{gymInfo.hotline}</p>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 block text-[10px] uppercase font-medium flex items-center gap-1">
                  <Mail className="w-3 h-3" /> Email hỗ trợ:
                </span>
                <p className="font-medium text-white">{gymInfo.email}</p>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 block text-[10px] uppercase font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Thời gian phục vụ:
                </span>
                <p className="font-medium text-white">{gymInfo.hoursText}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
