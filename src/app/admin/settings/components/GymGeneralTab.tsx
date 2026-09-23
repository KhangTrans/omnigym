"use client";

import React from "react";
import { Building2, MapPin, Phone, Mail, Globe, Share2 } from "lucide-react";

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
}

export default function GymGeneralTab({ gymData, setGymData }: GymGeneralTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      <div className="lg:col-span-2 space-y-6">
        {/* Brand Profile */}
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            Hồ Sơ Thương Hiệu
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Tên phòng gym</label>
              <input
                type="text"
                value={gymData.name}
                onChange={e => setGymData({ ...gymData, name: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Khẩu hiệu (Slogan)</label>
              <input
                type="text"
                value={gymData.slogan}
                onChange={e => setGymData({ ...gymData, slogan: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400">Giới thiệu tổng quan</label>
            <textarea
              rows={4}
              value={gymData.description}
              onChange={e => setGymData({ ...gymData, description: e.target.value })}
              className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-800/60">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Tổng diện tích</label>
              <input
                type="text"
                value={gymData.totalArea}
                onChange={e => setGymData({ ...gymData, totalArea: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Năm thành lập</label>
              <input
                type="text"
                value={gymData.establishedYear}
                onChange={e => setGymData({ ...gymData, establishedYear: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Sức chứa tối đa</label>
              <input
                type="text"
                value={gymData.capacity}
                onChange={e => setGymData({ ...gymData, capacity: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Address Card & Map Preview */}
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            Địa Chỉ & Bản Đồ
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400">Địa chỉ chi tiết</label>
            <input
              type="text"
              value={gymData.address}
              onChange={e => setGymData({ ...gymData, address: e.target.value })}
              className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-400">Liên kết Google Maps</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={gymData.mapEmbedUrl}
                onChange={e => setGymData({ ...gymData, mapEmbedUrl: e.target.value })}
                className="flex-1 bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <a
                href={gymData.mapEmbedUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gymData.address)}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold rounded-xl text-zinc-300 flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" /> Mở Map
              </a>
            </div>

            {/* Google Maps Interactive Preview */}
            <div className="mt-3 rounded-xl overflow-hidden border border-zinc-800 h-52 bg-[#070b13] relative">
              <iframe
                title="Google Maps Preview"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(gymData.address || "OmniGym Cần Thơ")}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contact Column */}
      <div className="space-y-6">
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-400" />
            Thông Tin Liên Lạc
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> Hotline CSKH
              </label>
              <input
                type="text"
                value={gymData.hotline}
                onChange={e => setGymData({ ...gymData, hotline: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-zinc-500" /> Điện thoại bàn / Lễ tân
              </label>
              <input
                type="text"
                value={gymData.phone}
                onChange={e => setGymData({ ...gymData, phone: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-zinc-500" /> Email hỗ trợ
              </label>
              <input
                type="email"
                value={gymData.email}
                onChange={e => setGymData({ ...gymData, email: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-zinc-500" /> Website
              </label>
              <input
                type="text"
                value={gymData.website}
                onChange={e => setGymData({ ...gymData, website: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Facebook Fanpage</label>
              <input
                type="text"
                value={gymData.facebook}
                onChange={e => setGymData({ ...gymData, facebook: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400">Instagram</label>
              <input
                type="text"
                value={gymData.instagram}
                onChange={e => setGymData({ ...gymData, instagram: e.target.value })}
                className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Live Center Status */}
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-5 shadow-md space-y-3">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Tình Trạng Sàn Tập</span>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-300">Trạng thái:</span>
            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold rounded-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Mở cửa
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800">
            <span>Học viên đang check-in:</span>
            <span className="font-extrabold text-white">86 người</span>
          </div>
        </div>
      </div>
    </div>
  );
}
