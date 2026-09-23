"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Camera,
  Layers,
  Maximize2,
  X,
} from "lucide-react";

interface CarouselImage {
  id: string;
  url: string;
  title: string;
  subtitle?: string;
  tag?: string;
}

interface GymImageCarouselProps {
  gallery?: any[];
  workoutZones?: any[];
}

export default function GymImageCarousel({
  gallery = [],
  workoutZones = [],
}: GymImageCarouselProps) {
  // Combine gallery images and workout zone images
  const images: CarouselImage[] = React.useMemo(() => {
    const list: CarouselImage[] = [];

    // Add images from admin gallery
    if (Array.isArray(gallery) && gallery.length > 0) {
      gallery.forEach((g) => {
        if (g.url) {
          list.push({
            id: `gal-${g.id || Math.random()}`,
            url: g.url,
            title: g.title || "Không gian phòng tập OmniGym",
            subtitle: "Hình ảnh cơ sở vật chất thực tế",
            tag: "Ảnh Phòng Tập",
          });
        }
      });
    }

    // Add images from workout zones
    if (Array.isArray(workoutZones) && workoutZones.length > 0) {
      workoutZones.forEach((z) => {
        if (z.image) {
          list.push({
            id: `zone-${z.id || Math.random()}`,
            url: z.image,
            title: z.name || "Khu vực tập luyện",
            subtitle: z.description ? `${z.description.slice(0, 100)}...` : z.area || "Khu vực tiêu chuẩn",
            tag: z.area ? `Khu Vực • ${z.area}` : "Không Gian Tập",
          });
        }
      });
    }

    // Default fallback if no images in DB yet
    if (list.length === 0) {
      list.push(
        {
          id: "def-1",
          url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&auto=format&fit=crop&q=80",
          title: "Sảnh Lễ Tân & Không Gian Đón Tiếp 5 Sao",
          subtitle: "Thiết kế sang trọng, hiện đại với hệ thống kiểm soát check-in thông minh.",
          tag: "Sảnh Chính",
        },
        {
          id: "def-2",
          url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=1600&auto=format&fit=crop&q=80",
          title: "Sàn Tạ Tự Do Chuẩn Thi Đấu Olympic",
          subtitle: "Hơn 10 giàn Power Rack, tạ đơn bọc cao su Ziva từ 1kg đến 60kg và sàn Deadlift giảm chấn.",
          tag: "Free Weights",
        },
        {
          id: "def-3",
          url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1600&auto=format&fit=crop&q=80",
          title: "Khu Vực Cardio Toàn Cảnh Panoramic View",
          subtitle: "Dàn máy chạy Technogym Skillrun tích hợp màn hình HD và quạt gió đối lưu không khí tươi.",
          tag: "Cardio Zone",
        },
        {
          id: "def-4",
          url: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1600&auto=format&fit=crop&q=80",
          title: "Studio Yoga & GroupX Cách Âm Chuyên Nghiệp",
          subtitle: "Sàn gỗ chống trượt, hệ thống âm thanh vòm đỉnh cao và trang bị sẵn thảm Liforme.",
          tag: "Yoga Studio",
        }
      );
    }

    return list;
  }, [gallery, workoutZones]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play effect
  useEffect(() => {
    if (isPaused || images.length <= 1) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, images.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const currentImage = images[currentIndex] || images[0];

  return (
    <div className="space-y-3">
      {/* Carousel Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
              Bộ Sưu Tập Hình Ảnh Phòng Tập
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                Slide Show
              </span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Góc nhìn toàn cảnh không gian, máy móc và tiện ích thực tế tại OmniGym
            </p>
          </div>
        </div>

        {/* Counter Badge & Navigation Buttons */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-zinc-400 bg-[#070b13] px-3 py-1.5 rounded-xl border border-zinc-800">
            <strong className="text-emerald-400">{currentIndex + 1}</strong> / {images.length}
          </span>
          <div className="flex items-center gap-1 bg-[#070b13] p-1 rounded-xl border border-zinc-800">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Ảnh trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Ảnh tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Carousel Container */}
      <div
        className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#1a2438] bg-[#070b13] shadow-2xl group select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Slides Track */}
        <div className="relative w-full h-[250px] sm:h-[380px] lg:h-[480px] overflow-hidden">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                idx === currentIndex ? "opacity-100 z-10 scale-100" : "opacity-0 z-0 scale-105 pointer-events-none"
              }`}
            >
              <img
                src={img.url}
                alt={img.title}
                className="w-full h-full object-cover"
              />
              {/* Cinematic Vignette & Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/30" />
            </div>
          ))}

          {/* Top Info Bar (Tag & Fullscreen) */}
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 z-20 flex items-center justify-between pointer-events-none">
            {currentImage.tag && (
              <span className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-black/70 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                {currentImage.tag}
              </span>
            )}

            <button
              onClick={() => setIsFullscreen(true)}
              className="pointer-events-auto p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-black/60 backdrop-blur-md border border-zinc-700 text-zinc-300 hover:text-white hover:bg-black/90 transition-all cursor-pointer shadow-lg"
              title="Phóng to ảnh"
            >
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Arrow Left Button */}
          <button
            onClick={handlePrev}
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-black/60 hover:bg-emerald-500 hover:text-zinc-950 text-white backdrop-blur-md border border-white/10 hover:border-emerald-400 flex items-center justify-center transition-all cursor-pointer shadow-xl opacity-90 sm:opacity-80 hover:opacity-100"
            title="Ảnh trước"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Arrow Right Button */}
          <button
            onClick={handleNext}
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-black/60 hover:bg-emerald-500 hover:text-zinc-950 text-white backdrop-blur-md border border-white/10 hover:border-emerald-400 flex items-center justify-center transition-all cursor-pointer shadow-xl opacity-90 sm:opacity-80 hover:opacity-100"
            title="Ảnh tiếp theo"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Bottom Caption Overlay */}
          <div className="absolute bottom-0 left-0 right-0 z-20 p-3.5 sm:p-8 space-y-1.5 sm:space-y-2">
            <div className="max-w-2xl space-y-1 animate-fade-in">
              <h3 className="text-sm sm:text-2xl lg:text-3xl font-black text-white leading-tight drop-shadow-md">
                {currentImage.title}
              </h3>
              {currentImage.subtitle && (
                <p className="text-[11px] sm:text-sm text-zinc-300 line-clamp-1 sm:line-clamp-2 leading-relaxed drop-shadow">
                  {currentImage.subtitle}
                </p>
              )}
            </div>

            {/* Pagination Dots */}
            <div className="pt-3 flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex
                      ? "w-8 bg-emerald-400 shadow-md shadow-emerald-400/50"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                  title={`Chuyển tới ảnh ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Thumbnail Preview Strip */}
        <div className="hidden md:flex items-center gap-2 p-3 bg-[#0c1322] border-t border-[#1a2438] overflow-x-auto scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={img.id}
              onClick={() => setCurrentIndex(idx)}
              className={`relative h-14 w-24 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                idx === currentIndex
                  ? "border-emerald-400 scale-105 shadow-md shadow-emerald-400/30"
                  : "border-transparent opacity-50 hover:opacity-100"
              }`}
            >
              <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20" />
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in">
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-5 right-5 p-2 rounded-full bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors z-30 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-zinc-900/80 text-white hover:bg-emerald-500 hover:text-zinc-950 transition-colors z-30 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-zinc-900/80 text-white hover:bg-emerald-500 hover:text-zinc-950 transition-colors z-30 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center justify-center space-y-4">
            <img
              src={currentImage.url}
              alt={currentImage.title}
              className="max-h-[75vh] w-auto object-contain rounded-2xl border border-zinc-800 shadow-2xl"
            />
            <div className="text-center space-y-1 text-zinc-300">
              <h4 className="text-lg font-black text-white">{currentImage.title}</h4>
              <p className="text-xs text-zinc-400">{currentImage.subtitle}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
