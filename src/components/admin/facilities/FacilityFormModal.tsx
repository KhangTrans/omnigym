"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Dumbbell,
  Check,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Building,
  MapPin,
  Hash,
  Wrench,
  Sparkles,
  Upload,
  CloudUpload,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { Facility, FacilityCategory, FacilityStatus } from "./types";
import { api } from "@/lib/api-client";

interface FacilityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedFacility: Facility, isEdit: boolean) => void;
  facilityToEdit?: Facility | null;
  getAccessToken?: () => Promise<string | null> | string | null;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

const PRESET_IMAGES = [
  {
    name: "Treadmill",
    url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600",
  },
  {
    name: "Stationary Bike",
    url: "https://images.unsplash.com/photo-1576678927484-cc907957088c?w=600",
  },
  {
    name: "Smith Machine",
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600",
  },
  {
    name: "Dumbbell Rack",
    url: "https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=600",
  },
  {
    name: "Chest Press Machine",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600",
  },
  {
    name: "Sauna Room",
    url: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600",
  },
  {
    name: "Cold Plunge Tub",
    url: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600",
  },
  {
    name: "InBody Scanner",
    url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600",
  },
];

export default function FacilityFormModal({
  isOpen,
  onClose,
  onSuccess,
  facilityToEdit,
  showToast,
}: FacilityFormModalProps) {
  const isEdit = !!facilityToEdit;

  const [activeTab, setActiveTab] = useState<"general" | "maintenance" | "media">(
    "general"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FacilityCategory>("STRENGTH");
  const [serialNumber, setSerialNumber] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [location, setLocation] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [warrantyExpiration, setWarrantyExpiration] = useState("");
  const [maintenanceInterval, setMaintenanceInterval] = useState(90);
  const [lastMaintenanceDate, setLastMaintenanceDate] = useState("");
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState("");
  const [maintenanceNotes, setMaintenanceNotes] = useState("");
  const [status, setStatus] = useState<FacilityStatus>("AVAILABLE");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
  );
  const [description, setDescription] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast.error("Image Too Large", "Image file size must not exceed 5MB.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type)) {
      showToast.error("Invalid Format", "Only JPG, PNG, or WEBP image files are supported.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      setImageUrl(base64Data);

      setIsUploadingImage(true);
      setUploadProgressText("Uploading equipment image to Cloudinary...");
      try {
        const data = await api.post("/api/facilities/upload", { image: base64Data });

        const cloudUrl = data.data?.url || data.url;
        if (cloudUrl) {
          setImageUrl(cloudUrl);
          showToast.success(
            "Image Upload Successful",
            "Equipment image has been uploaded securely to Cloudinary."
          );
        }
      } catch (err: any) {
        showToast.error("Cloudinary Upload Error", err.message);
      } finally {
        setIsUploadingImage(false);
        setUploadProgressText("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadUrlToCloudinary = async () => {
    if (!imageUrl || imageUrl.startsWith("data:image/")) return;
    if (imageUrl.includes("cloudinary.com")) {
      showToast.success("Notification", "This image is already hosted on Cloudinary.");
      return;
    }

    setIsUploadingImage(true);
    setUploadProgressText("Syncing image from URL to Cloudinary...");
    try {
      const data = await api.post("/api/facilities/upload", { image: imageUrl });

      const cloudUrl = data.data?.url || data.url;
      if (cloudUrl) {
        setImageUrl(cloudUrl);
        showToast.success(
          "Sync Successful",
          "External image link has been stored to Cloudinary."
        );
      }
    } catch (err: any) {
      showToast.error("Cloudinary Sync Error", err.message);
    } finally {
      setIsUploadingImage(false);
      setUploadProgressText("");
    }
  };

  const toInputDate = (dateStr?: string | null) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "" : d.toISOString().split("T")[0];
  };

  useEffect(() => {
    if (facilityToEdit) {
      setName(facilityToEdit.name || "");
      setCategory((facilityToEdit.category as FacilityCategory) || "STRENGTH");
      setSerialNumber(facilityToEdit.serialNumber || "");
      setManufacturer(facilityToEdit.manufacturer || "");
      setLocation(facilityToEdit.location || "");
      setPurchaseDate(toInputDate(facilityToEdit.purchaseDate));
      setWarrantyExpiration(toInputDate(facilityToEdit.warrantyExpiration));
      setMaintenanceInterval(facilityToEdit.maintenanceInterval || 90);
      setLastMaintenanceDate(toInputDate(facilityToEdit.lastMaintenanceDate));
      setNextMaintenanceDate(toInputDate(facilityToEdit.nextMaintenanceDate));
      setMaintenanceNotes(facilityToEdit.maintenanceNotes || "");
      setStatus(facilityToEdit.status || "AVAILABLE");
      setImageUrl(
        facilityToEdit.imageUrl ||
          "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
      );
      setDescription(facilityToEdit.description || "");
    } else {
      // Reset form for create
      setName("");
      setCategory("STRENGTH");
      setSerialNumber("");
      setManufacturer("");
      setLocation("Floor 1 - Training Zone");
      setPurchaseDate(new Date().toISOString().split("T")[0]);
      setWarrantyExpiration(
        new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
      );
      setMaintenanceInterval(90);
      setLastMaintenanceDate(new Date().toISOString().split("T")[0]);
      setNextMaintenanceDate(
        new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
      );
      setMaintenanceNotes("");
      setStatus("AVAILABLE");
      setImageUrl("https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600");
      setDescription("");
    }
    setFormError(null);
    setActiveTab("general");
  }, [facilityToEdit, isOpen]);

  const handleGenerateSerialNumber = () => {
    const prefix = category.substring(0, 3).toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    const year = new Date().getFullYear();
    setSerialNumber(`EQ-${prefix}-${year}-${rand}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Please enter the equipment / amenity name.");
      setActiveTab("general");
      return;
    }

    if (maintenanceInterval <= 0) {
      setFormError("Periodic maintenance interval must be greater than 0 days.");
      setActiveTab("maintenance");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        name: name.trim(),
        category,
        serialNumber: serialNumber.trim() || undefined,
        manufacturer: manufacturer.trim() || undefined,
        location: location.trim() || undefined,
        purchaseDate: purchaseDate || undefined,
        warrantyExpiration: warrantyExpiration || undefined,
        maintenanceInterval: Number(maintenanceInterval),
        lastMaintenanceDate: lastMaintenanceDate || undefined,
        nextMaintenanceDate: nextMaintenanceDate || undefined,
        maintenanceNotes: maintenanceNotes.trim() || undefined,
        status,
        imageUrl: imageUrl.trim() || undefined,
        description: description.trim() || undefined,
      };

      const data = isEdit
        ? await api.put(`/api/facilities/${facilityToEdit.id}`, payload)
        : await api.post("/api/facilities", payload);

      showToast.success(
        isEdit
          ? "Equipment Updated Successfully"
          : "New Equipment Registered Successfully",
        `Saved details for: ${data.data?.name || name}`
      );

      onSuccess(data.data, isEdit);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "An error occurred while saving equipment data.");
      showToast.error("Failed to Save Equipment", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-3xl h-auto max-h-[85dvh] overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] bg-[#111622]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  {isEdit
                    ? "Update Equipment & Amenity Profile"
                    : "Register New Gym Equipment / Facility"}
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                {isEdit
                  ? "Adjust technical specifications, maintenance schedule, and operational status"
                  : "Add a new asset to the gym's equipment and facility inventory"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/[0.07] bg-[#090d14] px-6">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "general"
                ? "border-white text-white bg-white/[0.04]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            1. Basic Information
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("maintenance")}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "maintenance"
                ? "border-white text-white bg-white/[0.04]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            2. Procurement & Maintenance
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("media")}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "media"
                ? "border-white text-white bg-white/[0.04]"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            3. Media & Specifications
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-6 space-y-5 flex-1">
            
            {/* Error Notification Alert */}
            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{formError}</span>
              </div>
            )}

            {/* TAB 1: General */}
            {activeTab === "general" && (
              <div className="space-y-4 animate-fade-in">
                {/* Equipment Name */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                    Equipment / Amenity Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Technogym Excite Live Run Treadmill"
                    className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Category Classification <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FacilityCategory)}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    >
                      <option value="CARDIO">Cardio & Endurance (Treadmill, Bike, Rower...)</option>
                      <option value="STRENGTH">Strength & Selectorized (Selectorized / Smith...)</option>
                      <option value="FREE_WEIGHTS">Free Weights & Barbells (Dumbbells, Barbells, Plates...)</option>
                      <option value="FUNCTIONAL">Functional & Crossfit (Kettlebells, Ropes...)</option>
                      <option value="RECOVERY">Recovery & Spa (Sauna, Cryo, Jacuzzi...)</option>
                      <option value="AMENITY">Amenities & Assessment (InBody, Locker, Shower...)</option>
                      <option value="OTHER">Other Equipment</option>
                    </select>
                  </div>

                  {/* Serial Number */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-zinc-300">
                        Serial Number / Asset Tag
                      </label>
                      <button
                        type="button"
                        onClick={handleGenerateSerialNumber}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-2.5 h-2.5" /> Auto-generate
                      </button>
                    </div>
                    <div className="relative">
                      <Hash className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={serialNumber}
                        onChange={(e) => setSerialNumber(e.target.value)}
                        placeholder="e.g. EQ-CAR-2026-101"
                        className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Manufacturer */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Manufacturer / Brand
                    </label>
                    <div className="relative">
                      <Building className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={manufacturer}
                        onChange={(e) => setManufacturer(e.target.value)}
                        placeholder="e.g. Technogym (Italy), LifeFitness..."
                        className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Location Area */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Gym Floor Location / Zone
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Floor 1 - Cardio Zone A"
                        className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Maintenance & Procurement */}
            {activeTab === "maintenance" && (
              <div className="space-y-4 animate-fade-in">
                {/* Operating Status */}
                <div className="bg-[#090d14] p-4 rounded-xl border border-white/[0.08]">
                  <label className="text-xs font-semibold text-zinc-300 block mb-2">
                    Equipment Operational Status
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("AVAILABLE")}
                      className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                        status === "AVAILABLE"
                          ? "bg-emerald-500/10 border-emerald-500/40 text-white"
                          : "bg-[#111622] border-white/[0.07] text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-white">Ready for Use</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Operating normally, available for members
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatus("MAINT")}
                      className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                        status === "MAINT"
                          ? "bg-amber-500/10 border-amber-500/40 text-white"
                          : "bg-[#111622] border-white/[0.07] text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400 mt-1 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-white">Under Maintenance</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Temporarily suspended for repair / inspection
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Purchase Date */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Purchase / Inward Date
                    </label>
                    <input
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    />
                  </div>

                  {/* Warranty Expiration */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Warranty Expiration
                    </label>
                    <input
                      type="date"
                      value={warrantyExpiration}
                      onChange={(e) => setWarrantyExpiration(e.target.value)}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    />
                  </div>

                  {/* Maintenance Interval */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Maintenance Interval (days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={maintenanceInterval}
                      onChange={(e) => setMaintenanceInterval(Number(e.target.value))}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Last Maintenance Date */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Last Maintenance Date
                    </label>
                    <input
                      type="date"
                      value={lastMaintenanceDate}
                      onChange={(e) => setLastMaintenanceDate(e.target.value)}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    />
                  </div>

                  {/* Next Maintenance Date */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                      Projected Next Maintenance
                    </label>
                    <input
                      type="date"
                      value={nextMaintenanceDate}
                      onChange={(e) => setNextMaintenanceDate(e.target.value)}
                      className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
                    />
                  </div>
                </div>

                {/* Maintenance Notes */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                    Technical Notes & Service History
                  </label>
                  <textarea
                    rows={3}
                    value={maintenanceNotes}
                    onChange={(e) => setMaintenanceNotes(e.target.value)}
                    placeholder="e.g. Replaced drive belt, lubricated bearings, passed safety inspection."
                    className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: Media & Specs */}
            {activeTab === "media" && (
              <div className="space-y-4 animate-fade-in">
                {/* 1. Upload from Device */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                    Upload from Device (Auto-uploads to Cloudinary)
                  </label>
                  <label className="relative flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-white/[0.08] hover:border-white/20 rounded-2xl cursor-pointer bg-[#090d14] hover:bg-white/[0.02] transition-all group overflow-hidden">
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
                        <span className="text-xs font-semibold text-zinc-300">
                          {uploadProgressText || "Uploading image to Cloudinary..."}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-3 text-center">
                        <Upload className="w-6 h-6 text-zinc-400 group-hover:text-white mb-1.5 transition-colors" />
                        <p className="text-xs text-zinc-300 font-semibold group-hover:text-white">
                          Click to select an image file or drag and drop here
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">
                          Supports PNG, JPG, JPEG, WEBP (Max 5MB)
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      disabled={isUploadingImage}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* 2. Image URL & Cloudinary Sync */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-zinc-300">
                      Or Direct Image URL
                    </label>
                    {imageUrl && !imageUrl.startsWith("data:image/") && !imageUrl.includes("cloudinary.com") && (
                      <button
                        type="button"
                        onClick={handleUploadUrlToCloudinary}
                        disabled={isUploadingImage}
                        className="text-[11px] font-semibold text-zinc-300 hover:text-white flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>Sync this link to Cloudinary</span>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={imageUrl.startsWith("data:image/") ? "" : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors font-mono"
                    />
                  </div>
                </div>

                {/* 3. Preset image suggestions */}
                <div>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-2">
                    Preset reference photos:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_IMAGES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`text-xs px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                          imageUrl === preset.url
                            ? "bg-white/[0.1] text-white border-white/20 font-semibold"
                            : "bg-[#090d14] text-zinc-400 border-white/[0.08] hover:text-white"
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Live Preview with Cloudinary status */}
                {imageUrl && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-zinc-400">Equipment image preview:</span>
                      {imageUrl.includes("cloudinary.com") ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Cloudinary CDN Hosted</span>
                        </span>
                      ) : imageUrl.startsWith("data:image/") ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          <span>Device image (Ready to save)</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/[0.08] aspect-video max-w-sm flex items-center justify-center group">
                      <img
                        src={imageUrl}
                        alt="Equipment image preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                        }}
                      />
                      {isUploadingImage && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                          <p className="text-xs text-white font-medium">{uploadProgressText}</p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setImageUrl(
                            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                          )
                        }
                        title="Reset to default image"
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-zinc-400 hover:text-rose-400 hover:bg-black/90 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. Description & Specifications */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                    Technical Specifications & Guidelines
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Max user capacity 200kg, interactive touchscreen LED console, Bluetooth heart rate connectivity, 10-year motor warranty."
                    className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Form Buttons */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07] bg-[#111622]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl text-xs font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-xs disabled:opacity-50 flex items-center gap-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving equipment...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {isEdit ? "Update Profile" : "Save New Equipment"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
