import React, { useState } from "react";
import { RotateCw, RotateCcw, Award } from "lucide-react";
import { motion } from "motion/react";
import WearOSApp from "./WearOSApp";
import { AppSettings, Bookmark, WearOSScreen } from "../types";
import { CityPrayerTimes } from "../utils/prayerTimes";

interface WatchSimulatorProps {
  currentScreen: WearOSScreen;
  setCurrentScreen: (s: WearOSScreen) => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  bookmarks: Bookmark[];
  setBookmarks: React.Dispatch<React.SetStateAction<Bookmark[]>>;
  selectedSurah: number | null;
  setSelectedSurah: (n: number | null) => void;
  selectedAyah: number | null;
  setSelectedAyah: (n: number | null) => void;
  bezelScrollTrigger: number;
  setBezelScrollTrigger: React.Dispatch<React.SetStateAction<number>>;
  hapticPulse: "none" | "light" | "medium" | "heavy";
  setHapticPulse: (type: "light" | "medium" | "heavy") => void;
  activeCity: CityPrayerTimes;
  setActiveCity: (c: CityPrayerTimes) => void;
  onAyahRead?: (count: number) => void;
  currentKhatmaProgress: number;
}

export default function WatchSimulator({
  currentScreen,
  setCurrentScreen,
  settings,
  setSettings,
  bookmarks,
  setBookmarks,
  selectedSurah,
  setSelectedSurah,
  selectedAyah,
  setSelectedAyah,
  bezelScrollTrigger,
  setBezelScrollTrigger,
  hapticPulse,
  setHapticPulse,
  activeCity,
  setActiveCity,
  onAyahRead,
  currentKhatmaProgress
}: WatchSimulatorProps) {
  // Bezel Visual rotation degrees
  const [bezelRotation, setBezelRotation] = useState(0);

  // Trigger rotating bezel event
  const handleRotateBezel = (direction: "cw" | "ccw") => {
    const delta = direction === "cw" ? 1 : -1;
    setBezelScrollTrigger(prev => prev + delta);
    setBezelRotation(prev => (prev + delta * 15 + 360) % 360);
    setHapticPulse("light");
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 relative select-none">
      
      {/* Top Strap representation */}
      <div className="w-28 h-20 bg-gradient-to-b from-[#E5E1D8] via-[#FAF8F5] to-[#E5E1D8] rounded-t-3xl shadow-sm border-x border-[#D4CFC5]/80 opacity-90 z-0 transform translate-y-2"></div>
 
      {/* Main Watch Frame & Case */}
      <div className="relative w-80 h-80 rounded-full bg-gradient-to-tr from-[#D4CFC5] via-[#E5E1D8] to-[#FAF8F5] shadow-lg flex items-center justify-center z-10 border-4 border-[#D4CFC5]/80 p-1">
        
        {/* Haptic Visual Glow Ring during interactions */}
        {hapticPulse !== "none" && (
          <div 
            className={`absolute inset-0 rounded-full border-4 transition-all duration-300 pointer-events-none z-30 ${
              hapticPulse === "light" 
                ? "border-[#7C6A46]/30 scale-102" 
                : hapticPulse === "medium" 
                  ? "border-[#7C6A46]/50 scale-103 animate-ping" 
                  : "border-[#7C6A46]/70 scale-104 animate-ping"
            }`}
          ></div>
        )}
 
        {/* Physical Rotating Bezel Steel Ring */}
        <motion.div 
          className="absolute w-[308px] h-[308px] rounded-full border-[10px] border-double border-[#D4CFC5] bg-[#FAF8F5] flex items-center justify-center z-20 shadow-xs select-none cursor-pointer"
          animate={{ rotate: bezelRotation }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          style={{
            backgroundImage: "radial-gradient(circle, #FAF8F5 60%, #E5E1D8 100%)"
          }}
        >
          {/* Bezel Tic Marks (Every 30 degrees for high fidelity look) */}
          {[...Array(12)].map((_, idx) => {
            const angle = idx * 30;
            return (
              <div 
                key={idx}
                className="absolute w-1 h-3 bg-[#7C6A46]/60 rounded-full"
                style={{
                  transform: `rotate(${angle}deg) translateY(-142px)`
                }}
              ></div>
            );
          })}
 
          {/* Special Bezel Gold/Bronze Dot marker at 12 o'clock */}
          <div className="absolute w-2 h-2 bg-[#7C6A46] rounded-full top-1.5 left-1/2 -translate-x-1/2"></div>
        </motion.div>
 
        {/* Watch Screen Overlay - Bezel inner ring */}
        <div className="absolute w-[268px] h-[268px] rounded-full bg-black z-20 border-2 border-[#E5E1D8] overflow-hidden">
          
          {/* Active Wear OS Application Panel */}
          <WearOSApp 
            currentScreen={currentScreen}
            setCurrentScreen={setCurrentScreen}
            settings={settings}
            setSettings={setSettings}
            bookmarks={bookmarks}
            setBookmarks={setBookmarks}
            selectedSurah={selectedSurah}
            setSelectedSurah={setSelectedSurah}
            selectedAyah={selectedAyah}
            setSelectedAyah={setSelectedAyah}
            bezelScrollTrigger={bezelScrollTrigger}
            setHapticPulse={setHapticPulse}
            activeCity={activeCity}
            setActiveCity={setActiveCity}
            onAyahRead={onAyahRead}
            currentKhatmaProgress={currentKhatmaProgress}
          />
        </div>
 
        {/* Physical Buttons on Right Side */}
        {/* 1. Home / Power button (Gold Accent) */}
        <button 
          onClick={() => {
            setCurrentScreen("home");
            setHapticPulse("heavy");
          }}
          className="absolute -right-3 top-[100px] w-2.5 h-10 bg-gradient-to-r from-[#7C6A46] to-[#917E57] rounded-r border-y border-[#7C6A46] shadow-sm hover:brightness-110 active:scale-95 z-30"
          title="الرئيسية (Home Button)"
        ></button>
 
        {/* 2. Quick Action / Back button (Dark Steel) */}
        <button 
          onClick={() => {
            // Go back helper
            if (currentScreen === "reader") {
              setCurrentScreen("surah-list");
            } else if (currentScreen !== "home" && currentScreen !== "surah-list") {
              setCurrentScreen("home");
            } else {
              setCurrentScreen("home");
            }
            setHapticPulse("medium");
          }}
          className="absolute -right-3 bottom-[100px] w-2.5 h-10 bg-gradient-to-r from-[#9A958A] to-[#B0AAA0] rounded-r border-y border-[#9A958A] shadow-sm hover:brightness-110 active:scale-95 z-30"
          title="الرجوع (Back Button)"
        ></button>
      </div>
 
      {/* Bottom Strap representation */}
      <div className="w-28 h-20 bg-gradient-to-t from-[#E5E1D8] via-[#FAF8F5] to-[#E5E1D8] rounded-b-3xl shadow-sm border-x border-[#D4CFC5]/80 opacity-90 z-0 transform -translate-y-2"></div>
    </div>
  );
}
