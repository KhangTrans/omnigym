"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  Building2,
  Save,
  CheckCircle2,
  Layers,
  MapPin,
} from "lucide-react";

// Sub-components for Gym Information
import GymGeneralTab from "@/components/admin/settings/GymGeneralTab";
import GymZonesTab from "@/components/admin/settings/GymZonesTab";
import GymAmenitiesTab from "@/components/admin/settings/GymAmenitiesTab";
import GymGalleryTab from "@/components/admin/settings/GymGalleryTab";
import UploadImageModal from "@/components/admin/settings/UploadImageModal";
import WorkoutZoneModal from "@/components/admin/settings/WorkoutZoneModal";

type SettingsTab = "profile" | "facilities";

const normalizeSettingsTab = (value: string | null): SettingsTab => {
  switch (value) {
    case "facilities":
    case "zones":
    case "amenities":
    case "gallery":
      return "facilities";
    case "profile":
    case "general":
    case "operations":
    case "hours":
    case "rules":
    default:
      return "profile";
  }
};

interface Amenity {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

export default function AdminSettingsPage() {
  const { toast } = useToast();

  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  useEffect(() => {
    setActiveTab(normalizeSettingsTab(tabParam));
  }, [tabParam]);

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", tab === "profile" ? "/admin/settings" : `/admin/settings?tab=${tab}`);
    }
  };

  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Gym General Information
  const [gymData, setGymData] = useState({
    name: "",
    slogan: "",
    description: "",
    address: "",
    mapEmbedUrl: "",
    hotline: "",
    phone: "",
    email: "",
    website: "",
    facebook: "",
    instagram: "",
    totalArea: "",
    establishedYear: "",
    capacity: "",
  });

  // 2. Operating Hours
  const [hours, setHours] = useState({
    weekdayOpen: "",
    weekdayClose: "",
    weekendOpen: "",
    weekendClose: "",
    peakHoursMorning: "",
    peakHoursEvening: "",
    holidayNote: "",
  });

  // 3. Amenities
  const [amenities, setAmenities] = useState<Amenity[]>([]);

  // 4. Gallery Images
  const [gallery, setGallery] = useState<any[]>([]);

  // 5. Workout Zones
  const [workoutZones, setWorkoutZones] = useState<any[]>([]);

  // 6. Gym Rules
  const [rules, setRules] = useState<string[]>([]);
  const [newRule, setNewRule] = useState("");

  // Modals state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageForm, setImageForm] = useState({ title: "", url: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [zoneForm, setZoneForm] = useState({
    name: "",
    area: "",
    tag: "weights",
    image: "",
    description: "",
    highlights: "",
    equipments: "",
  });
  const [zoneImagePreview, setZoneImagePreview] = useState<string | null>(null);

  // Gallery file handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File Too Large", "Please select an image smaller than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImagePreview(dataUrl);
        setImageForm(prev => ({ ...prev, url: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGalleryImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageForm.url.trim()) {
      toast.error("Missing Image", "Please upload an image from your device or enter an image URL.");
      return;
    }
    const newImg = {
      id: Date.now().toString(),
      title: imageForm.title.trim() || "OmniGym Facility Space",
      url: imageForm.url,
    };
    setGallery(prev => [...prev, newImg]);
    setIsImageModalOpen(false);
    setImageForm({ title: "", url: "" });
    setImagePreview(null);
    toast.success("Success", "Added new image to the facility gallery.");
  };

  // Workout Zone handlers
  const handleOpenCreateZone = () => {
    setEditingZoneId(null);
    setZoneForm({
      name: "",
      area: "",
      tag: "weights",
      image: "",
      description: "",
      highlights: "",
      equipments: "",
    });
    setZoneImagePreview(null);
    setIsZoneModalOpen(true);
  };

  const handleOpenEditZone = (zone: any) => {
    setEditingZoneId(zone.id);
    setZoneForm({
      name: zone.name || "",
      area: zone.area || "",
      tag: zone.tag || "weights",
      image: zone.image || "",
      description: zone.description || "",
      highlights: Array.isArray(zone.highlights) ? zone.highlights.join("\n") : "",
      equipments: Array.isArray(zone.equipments) ? zone.equipments.join(", ") : "",
    });
    setZoneImagePreview(zone.image || null);
    setIsZoneModalOpen(true);
  };

  const handleZoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File Too Large", "Please select an image smaller than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setZoneImagePreview(dataUrl);
        setZoneForm(prev => ({ ...prev, image: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneForm.name.trim()) {
      toast.error("Missing Information", "Please enter the workout zone name.");
      return;
    }

    const highlightsList = zoneForm.highlights
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean);

    const equipmentsList = zoneForm.equipments
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    const zoneData = {
      id: editingZoneId || `zone-${Date.now()}`,
      name: zoneForm.name.trim(),
      area: zoneForm.area.trim() || "100 m²",
      tag: zoneForm.tag,
      image: zoneForm.image.trim() || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
      description: zoneForm.description.trim(),
      highlights: highlightsList.length > 0 ? highlightsList : ["Modern facility", "International standard"],
      equipments: equipmentsList.length > 0 ? equipmentsList : ["Olympic standard equipment"],
    };

    if (editingZoneId) {
      setWorkoutZones(prev => prev.map(z => (z.id === editingZoneId ? zoneData : z)));
      toast.success("Updated Successfully", `Saved changes for zone ${zoneData.name}`);
    } else {
      setWorkoutZones(prev => [...prev, zoneData]);
      toast.success("Created Successfully", `Created workout zone ${zoneData.name}`);
    }

    setIsZoneModalOpen(false);
  };

  const handleDeleteZone = (id: string, name: string) => {
    setWorkoutZones(prev => prev.filter(z => z.id !== id));
    toast.success("Zone Removed", `Deleted zone ${name}`);
  };

  const handleToggleAmenity = (id: string) => {
    setAmenities(prev =>
      prev.map(item => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleAddRule = () => {
    if (!newRule.trim()) return;
    setRules(prev => [...prev, newRule.trim()]);
    setNewRule("");
  };

  const handleDeleteRule = (index: number) => {
    setRules(prev => prev.filter((_, i) => i !== index));
  };

  // Sync data from database via API
  useEffect(() => {
    const fetchGymInfo = async () => {
      try {
        setIsLoading(true);
        const json = await api.get("/api/gym-info");
        if (json?.data) {
          const d = json.data;
          setGymData({
            name: d.name || "",
            slogan: d.slogan || "",
            description: d.description || "",
            address: d.address || "",
            mapEmbedUrl: d.mapEmbedUrl || "https://maps.google.com",
            hotline: d.hotline || "",
            phone: d.phone || "",
            email: d.email || "",
            website: d.website || "",
            facebook: d.facebook || "",
            instagram: d.instagram || "",
            totalArea: d.totalArea || "",
            establishedYear: d.establishedYear ? String(d.establishedYear) : "2024",
            capacity: d.capacity ? String(d.capacity) : "350",
          });
          if (d.operatingHours) setHours(d.operatingHours);
          if (d.amenities && Array.isArray(d.amenities)) setAmenities(d.amenities);
          if (d.gallery && Array.isArray(d.gallery)) setGallery(d.gallery);
          if (d.workoutZones && Array.isArray(d.workoutZones)) {
            setWorkoutZones(d.workoutZones);
          }
          if (d.rules && Array.isArray(d.rules)) setRules(d.rules);
        }
      } catch (err) {
        console.error("Error loading gym profile info:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGymInfo();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        ...gymData,
        establishedYear: parseInt(gymData.establishedYear) || 2024,
        capacity: parseInt(gymData.capacity) || 350,
        operatingHours: hours,
        amenities,
        gallery,
        workoutZones,
        rules,
      };

      await api.put("/api/gym-info", payload);

      setIsSaved(true);
      toast.success("Success!", "Saved all gym information to the database.");
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err: any) {
      toast.error("Failed", err.message || "Could not save settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-emerald-400" />
            Gym Information & Profile
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage gym profile, operations, facilities, amenities, media, and policies
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving || isLoading}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer shadow-lg uppercase tracking-wider ${
            isSaved
              ? "bg-emerald-600 text-white"
              : isSaving || isLoading
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
          }`}
        >
          {isSaved ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Saved
            </>
          ) : isSaving ? (
            <>
              <span className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Changes
            </>
          )}
        </button>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-800 text-xs font-bold scrollbar-none">
        {[
          { id: "profile", label: "Profile & Operations", icon: <MapPin className="w-4 h-4" /> },
          { id: "facilities", label: "Facilities & Media", icon: <Layers className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id as SettingsTab)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-emerald-500 text-zinc-950 font-black shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading state indicator */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-500 font-medium">Loading gym information from system...</p>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {activeTab === "profile" && (
            <>
              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">Gym Profile &amp; Location</h2>
                  <p className="text-xs text-zinc-500">Manage the gym identity, address, map and contact information.</p>
                </div>
                <GymGeneralTab
                  gymData={gymData}
                  setGymData={setGymData}
                  hours={hours}
                  setHours={setHours}
                  rules={rules}
                  newRule={newRule}
                  setNewRule={setNewRule}
                  onAddRule={handleAddRule}
                  onDeleteRule={handleDeleteRule}
                />
              </section>
            </>
          )}
          {activeTab === "facilities" && (
            <>
              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">Workout Spaces</h2>
                  <p className="text-xs text-zinc-500">Manage training areas and equipment information.</p>
                </div>
                <GymZonesTab workoutZones={workoutZones} onOpenCreateZone={handleOpenCreateZone} onOpenEditZone={handleOpenEditZone} onDeleteZone={handleDeleteZone} />
              </section>
              <section className="space-y-3 border-t border-zinc-800 pt-6">
                <div>
                  <h2 className="text-sm font-bold text-white">Amenities &amp; Services</h2>
                  <p className="text-xs text-zinc-500">Choose the services visible to gym members.</p>
                </div>
                <GymAmenitiesTab amenities={amenities} onToggleAmenity={handleToggleAmenity} />
              </section>
              <section className="space-y-3 border-t border-zinc-800 pt-6">
                <div>
                  <h2 className="text-sm font-bold text-white">Photo Gallery</h2>
                  <p className="text-xs text-zinc-500">Manage photos displayed for the gym facility.</p>
                </div>
                <GymGalleryTab gallery={gallery} setGallery={setGallery} onOpenUploadModal={() => { setImageForm({ title: "", url: "" }); setImagePreview(null); setIsImageModalOpen(true); }} />
              </section>
            </>
          )}
        </div>
      )}

      {/* Modal 1: Upload Image */}
      <UploadImageModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        imageForm={imageForm}
        setImageForm={setImageForm}
        imagePreview={imagePreview}
        setImagePreview={setImagePreview}
        onFileSelect={handleFileSelect}
        onSubmit={handleSaveGalleryImage}
      />

      {/* Modal 2: Workout Zone */}
      <WorkoutZoneModal
        isOpen={isZoneModalOpen}
        onClose={() => setIsZoneModalOpen(false)}
        editingZoneId={editingZoneId}
        zoneForm={zoneForm}
        setZoneForm={setZoneForm}
        zoneImagePreview={zoneImagePreview}
        setZoneImagePreview={setZoneImagePreview}
        onFileSelect={handleZoneFileSelect}
        onSubmit={handleSaveZone}
      />
    </div>
  );
}