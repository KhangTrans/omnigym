"use client";

import React, { useEffect, useRef, useState } from "react";
import { Navigation, MapPin, Locate, ExternalLink, Loader2, Sparkles } from "lucide-react";

export interface BranchLocation {
  id: string;
  name: string;
  address: string;
  phone?: string;
  hours?: string;
  tag?: string;
  rating?: string;
  distance?: string;
  lat: number;
  lng: number;
  [key: string]: any;
}

interface BranchMapProps {
  branches: BranchLocation[];
  selectedBranch?: BranchLocation | null;
  onSelectBranch?: (branch: BranchLocation) => void;
  mode?: "all" | "single";
  height?: string;
}

const LEAFLET_CSS_ID = "leaflet-css-cdn";
const LEAFLET_JS_ID = "leaflet-js-cdn";

function loadLeaflet(): Promise<any> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return;
    if ((window as any).L) {
      resolve((window as any).L);
      return;
    }

    // Inject CSS if not exists
    if (!document.getElementById(LEAFLET_CSS_ID)) {
      const link = document.createElement("link");
      link.id = LEAFLET_CSS_ID;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.crossOrigin = "";
      document.head.appendChild(link);
    }

    // Inject JS if not exists
    let script = document.getElementById(LEAFLET_JS_ID) as HTMLScriptElement;
    if (!script) {
      script = document.createElement("script");
      script.id = LEAFLET_JS_ID;
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.crossOrigin = "";
      script.async = true;
      script.onload = () => resolve((window as any).L);
      script.onerror = (err) => reject(err);
      document.body.appendChild(script);
    } else {
      if ((window as any).L) {
        resolve((window as any).L);
      } else {
        script.addEventListener("load", () => resolve((window as any).L));
      }
    }
  });
}

// Haversine formula to compute distance in km
function computeDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export default function BranchMap({
  branches,
  selectedBranch,
  onSelectBranch,
  mode = "all",
  height = "420px",
}: BranchMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [nearestBranch, setNearestBranch] = useState<{ branch: BranchLocation; distance: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadLeaflet()
      .then((L) => {
        if (!isMounted || !mapContainerRef.current) return;

        // Clean up previous instance if any
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const centerCoords =
          mode === "single" && selectedBranch
            ? [selectedBranch.lat, selectedBranch.lng]
            : [10.7725, 106.7050]; // TP.HCM Center

        const initialZoom = mode === "single" ? 16 : 12;

        const map = L.map(mapContainerRef.current, {
          center: centerCoords,
          zoom: initialZoom,
          zoomControl: false,
        });

        // Add Zoom Control at bottom right
        L.control.zoom({ position: "bottomright" }).addTo(map);

        // CartoDB Dark Matter tiles (100% Free, elegant dark mode for OmniGym)
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;

        // Custom Gym Icon
        const createGymIcon = (name: string, isHighlighted: boolean = false) => {
          return L.divIcon({
            className: "custom-gym-marker",
            html: `
              <div class="relative flex items-center justify-center cursor-pointer group">
                <div class="absolute w-8 h-8 rounded-full ${
                  isHighlighted ? "bg-emerald-400/40 animate-ping" : "bg-emerald-500/20"
                }"></div>
                <div class="w-8 h-8 rounded-xl ${
                  isHighlighted ? "bg-emerald-500 text-zinc-950 border-white" : "bg-[#111622] text-emerald-400 border-emerald-500/60"
                } border-2 flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 5v14"/>
                    <path d="M18 5v14"/>
                    <path d="M2 9h4"/>
                    <path d="M2 15h4"/>
                    <path d="M18 9h4"/>
                    <path d="M18 15h4"/>
                    <path d="M6 12h12"/>
                  </svg>
                </div>
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -18],
          });
        };

        // Render branches
        const renderList = mode === "single" && selectedBranch ? [selectedBranch] : branches;

        renderList.forEach((b) => {
          const isSelected = selectedBranch && selectedBranch.id === b.id;
          const marker = L.marker([b.lat, b.lng], {
            icon: createGymIcon(b.name, isSelected || false),
          }).addTo(map);

          const popupContent = `
            <div style="background: #111622; color: #fff; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); font-family: inherit; min-width: 230px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-size: 9px; font-weight: 700; text-transform: uppercase; color: #10b981; letter-spacing: 0.05em; background: rgba(16,185,129,0.1); padding: 2px 6px; border-radius: 4px;">${
                  b.tag ? b.tag.toUpperCase() : "OMNIGYM"
                }</span>
                <span style="font-size: 10px; font-weight: 700; color: #fbbf24;">★ ${b.rating || "5.0"}</span>
              </div>
              <h4 style="font-size: 13px; font-weight: 700; margin: 4px 0 6px 0; color: #ffffff;">${b.name}</h4>
              <p style="font-size: 10.5px; color: #94a3b8; margin: 0 0 6px 0; line-height: 1.35;">${b.address}</p>
              ${
                b.hours
                  ? `<p style="font-size: 10.5px; color: #64748b; margin: 0 0 10px 0;">${b.hours}</p>`
                  : ""
              }
              <div style="display: flex; gap: 6px; margin-top: 8px;">
                <a href="https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}" target="_blank" rel="noopener noreferrer" style="flex: 1; text-align: center; background: #10b981; color: #022c22; font-size: 11px; font-weight: 700; padding: 7px 10px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
                  <span>Chỉ đường</span>
                  <span style="font-size: 12px;">↗</span>
                </a>
              </div>
            </div>
          `;

          marker.bindPopup(popupContent, {
            className: "dark-custom-popup",
            closeButton: false,
          });

          marker.on("click", () => {
            if (onSelectBranch) {
              onSelectBranch(b);
            }
          });

          if (mode === "single") {
            marker.openPopup();
          }
        });

        // Small delay to ensure container dimension is recognized
        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
          setIsLoading(false);
        }, 150);
      })
      .catch((err) => {
        console.error("Leaflet load error:", err);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mode, selectedBranch]);

  // Handle GPS location to find nearest branch
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt của bạn không hỗ trợ định vị GPS.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;
        setUserCoords({ lat: userLat, lng: userLng });

        const map = mapInstanceRef.current;
        const L = (window as any).L;

        if (map && L) {
          // Remove old user marker
          if (userMarkerRef.current) {
            userMarkerRef.current.remove();
          }

          // User GPS Icon
          const userIcon = L.divIcon({
            className: "user-gps-marker",
            html: `
              <div class="relative flex items-center justify-center">
                <div class="absolute w-8 h-8 rounded-full bg-cyan-500/40 animate-ping"></div>
                <div class="w-5 h-5 rounded-full bg-cyan-400 border-2 border-white shadow-lg flex items-center justify-center shadow-cyan-500/50">
                  <div class="w-1.5 h-1.5 rounded-full bg-[#111622]"></div>
                </div>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          userMarkerRef.current = L.marker([userLat, userLng], { icon: userIcon })
            .addTo(map)
            .bindPopup(
              `<div style="background: #111622; color: #fff; padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); font-size: 11px; font-weight: 600;">Vị trí hiện tại của bạn</div>`,
              { closeButton: false }
            );

          // Find nearest branch
          let minDistance = Infinity;
          let nearest: BranchLocation | null = null;

          branches.forEach((b) => {
            const dist = computeDistance(userLat, userLng, b.lat, b.lng);
            if (dist < minDistance) {
              minDistance = dist;
              nearest = b;
            }
          });

          if (nearest) {
            setNearestBranch({ branch: nearest, distance: minDistance });
            // Zoom to show both user and nearest branch
            const bounds = L.latLngBounds([
              [userLat, userLng],
              [(nearest as BranchLocation).lat, (nearest as BranchLocation).lng],
            ]);
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
          } else {
            map.setView([userLat, userLng], 14);
          }
        }

        setIsLocating(false);
      },
      (err) => {
        console.warn("Geolocation error:", err);
        alert("Không thể lấy vị trí hiện tại của bạn. Vui lòng cho phép quyền định vị vị trí trên trình duyệt.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14] shadow-sm">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-20 bg-[#090d14]/80 backdrop-blur-xs flex items-center justify-center gap-2 text-xs font-medium text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Đang tải bản đồ OmniGym...</span>
        </div>
      )}

      {/* Floating Header Actions (Only for 'all' mode) */}
      {mode === "all" && (
        <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Nearest Gym Badge */}
          {nearestBranch ? (
            <div className="pointer-events-auto bg-[#111622]/95 backdrop-blur-md border border-emerald-500/30 px-3.5 py-2 rounded-lg text-xs shadow-md flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <span className="text-[10px] text-zinc-400 block font-normal">Chi nhánh gần bạn nhất:</span>
                <span className="font-semibold text-white text-[12px]">{nearestBranch.branch.name}</span>
                <span className="ml-2 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 font-medium rounded text-[10px] tabular-nums">
                  ~{nearestBranch.distance} km
                </span>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${nearestBranch.branch.lat},${nearestBranch.branch.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 p-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-md transition-colors"
                title="Chỉ đường Google Maps"
              >
                <Navigation className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            <div className="pointer-events-auto bg-[#111622]/90 backdrop-blur-md border border-white/[0.08] px-3 py-1.5 rounded-lg text-[11px] font-medium text-zinc-300 shadow-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{branches.length} chi nhánh đạt chuẩn quốc tế</span>
            </div>
          )}

          {/* GPS Locate Button */}
          <button
            onClick={handleLocateMe}
            disabled={isLocating}
            className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 bg-[#111622]/95 hover:bg-white/[0.08] text-zinc-200 hover:text-white font-medium text-xs rounded-lg border border-white/[0.08] transition-all shadow-sm backdrop-blur-md disabled:opacity-50 cursor-pointer"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Locate className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isLocating ? "Đang định vị..." : "Chi nhánh gần tôi"}</span>
          </button>
        </div>
      )}

      {/* Map Container */}
      <div ref={mapContainerRef} style={{ height }} className="w-full" />

      {/* Embedded CSS for Dark Theme Leaflet Popups */}
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
          line-height: normal !important;
        }
        .leaflet-popup-tip {
          background: #111622 !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
        }
        .leaflet-container {
          background: #090d14 !important;
          font-family: inherit !important;
        }
      `}</style>
    </div>
  );
}
