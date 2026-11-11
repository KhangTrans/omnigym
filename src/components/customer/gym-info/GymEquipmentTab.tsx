"use client";

import React from "react";
import { Dumbbell, ShieldCheck } from "lucide-react";

export default function GymEquipmentTab() {
  const equipments = [
    {
      brand: "Technogym (Italy)",
      category: "Cardio & Smart Treadmills",
      models: ["Skillrun TX", "Excite Live Synchro", "Skillbike Pro"],
      feature: "21-inch touchscreen simulating real outdoor running tracks, integrated Polar heart-rate sensors.",
    },
    {
      brand: "Eleiko (Sweden)",
      category: "Olympic Powerlifting & Barbells",
      models: ["IPF Competition Bar 20kg", "IWF Training Bar", "Bumper Plates"],
      feature: "Swedish steel rated for 1,500 kg loads, IPF international competition knurling for optimal non-slip grip.",
    },
    {
      brand: "Rogue Fitness (USA)",
      category: "Squat Racks & Rig Systems",
      models: ["Monster Lite Rigs", "Monster Squat Stand", "Safety Spotter Arms"],
      feature: "Ultra-heavy-duty 3x3 inch steel box tubing with secure locking safety spotter arms.",
    },
    {
      brand: "Life Fitness (USA)",
      category: "Selectorized Pin-loaded Machines",
      models: ["Signature Series Chest Press", "Lat Pulldown Pro", "Leg Extension"],
      feature: "Biomechanical ergonomic motion paths accurately simulating natural joint articulation.",
    },
    {
      brand: "InBody (Korea)",
      category: "Medical Body Composition Analyzer",
      models: ["InBody 770 Clinical Grade"],
      feature: "Multi-frequency bioelectrical impedance testing intracellular/extracellular water and visceral fat.",
    },
    {
      brand: "Concept2 (USA)",
      category: "Indoor Rowing & SkiErg",
      models: ["Model D Rower PM5", "SkiErg Stand"],
      feature: "Natural air-resistance flywheel, the global training standard for Olympic rowing athletes.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" /> Olympic-Standard Equipment Network
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            All fitness machines at OmniGym are imported authentic models with weekly certified maintenance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipments.map((eq, idx) => (
            <div key={idx} className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                    {eq.brand}
                  </span>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{eq.category}</h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-medium border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" /> Authentic
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">{eq.feature}</p>

              <div className="pt-2 border-t border-white/[0.07] space-y-1">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block">
                  Featured Models:
                </span>
                <div className="flex flex-wrap gap-1">
                  {eq.models.map((m, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-[#111622] px-2 py-0.5 rounded text-zinc-300 border border-white/[0.07]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}