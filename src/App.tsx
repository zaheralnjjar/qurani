import React, { useState, useEffect } from "react";
import { Sparkles, Compass, Shield, Award, BookOpen, Clock, Heart } from "lucide-react";
import WatchSimulator from "./components/WatchSimulator";
import CompanionApp from "./components/CompanionApp";
import { AppSettings, Bookmark, KhatmaPlan, WearOSScreen } from "./types";
import { CityPrayerTimes, SUPPORTED_CITIES } from "./utils/prayerTimes";

export default function App() {
  // Shared States (Real-time Synced between Watch and Phone!)
  const [currentScreen, setCurrentScreen] = useState<WearOSScreen>("home");
  const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
  const [selectedAyah, setSelectedAyah] = useState<number | null>(null);
  
  const [settings, setSettings] = useState<AppSettings>({
    fontSize: 20,
    fontFamily: "uthmanic",
    textColor: "#7C6A46",
    lineSpacing: 1.6,
    ayahNumberStyle: "arabic",
    textPadding: "medium",
    theme: "beige",
    zebraStripes: true,
    zebraColorOdd: "#FAF8F5",
    zebraColorEven: "#FFFFFF",
    zebraOpacity: 100,
    transitionsEnabled: true,
    dhkrReminder: true,
    readingReminder: true,
    prayerAthan: true,
    hapticEnabled: true,
    defaultReciter: "afasy",
    audioRepeatMode: "none",
    playbackSpeed: 1.0,
    downloadWiFiOnly: true,
    calculationMethod: "UmmAlQura",
    juristicMethod: "standard",
    manualCorrection: 0
  });

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([
    {
      id: "1-1-initial",
      surahNumber: 1,
      surahName: "الفاتحة",
      ayahNumber: 1,
      note: "الورد اليومي - سورة الافتتاح المباركة",
      createdAt: new Date().toLocaleDateString("ar-SA")
    }
  ]);

  const [bezelScrollTrigger, setBezelScrollTrigger] = useState(0);
  const [hapticPulse, setHapticPulse] = useState<"none" | "light" | "medium" | "heavy">("none");
  const [activeCity, setActiveCity] = useState<CityPrayerTimes>(SUPPORTED_CITIES[0]); // Mecca default

  // Metrics state (synced with actions!)
  const [totalAyahsRead, setTotalAyahsRead] = useState(14);
  const [totalMinutesRead, setTotalMinutesRead] = useState(8);
  const [readingStreak, setReadingStreak] = useState(3);

  const [khatmaPlan, setKhatmaPlan] = useState<KhatmaPlan>({
    id: "khatma-30",
    title: "خطة ختمة 30 يوماً",
    durationDays: 30,
    startDate: new Date().toLocaleDateString("ar-SA"),
    currentDay: 1,
    completedAyahs: 14,
    totalAyahs: 6236,
    isActive: true
  });

  // Calculate percentage of Khatma completion
  const currentKhatmaProgress = (khatmaPlan.completedAyahs / khatmaPlan.totalAyahs) * 100;

  // Handle auto-clearing haptic pulse animation state
  useEffect(() => {
    if (hapticPulse !== "none") {
      const t = setTimeout(() => {
        setHapticPulse("none");
      }, 500);
      return () => clearTimeout(t);
    }
  }, [hapticPulse]);

  // Handle incrementing read metrics when an ayah is clicked
  const handleAyahRead = (count: number) => {
    setTotalAyahsRead(prev => prev + count);
    setKhatmaPlan(prev => ({
      ...prev,
      completedAyahs: Math.min(prev.totalAyahs, prev.completedAyahs + count)
    }));
    
    // Increment minutes read every 5 ayahs
    if ((totalAyahsRead + count) % 5 === 0) {
      setTotalMinutesRead(prev => prev + 1);
    }
  };

  // Helper trigger to set haptic pulses from child components
  const triggerHaptic = (type: "light" | "medium" | "heavy") => {
    setHapticPulse(type);
  };

  // Mobile viewport view tab selector
  const [activeViewTab, setActiveViewTab] = useState<"both" | "watch" | "phone">("both");

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#2D2D2D] flex flex-col items-center justify-between p-4 md:p-6 overflow-x-hidden font-serif">
      
      {/* Decorative Islamic Background Elements */}
      <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#7C6A46]/5 to-transparent pointer-events-none"></div>

      {/* Main Header Brand */}
      <header className="w-full max-w-6xl flex flex-col items-center text-center py-4 z-10">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="p-1.5 rounded-full bg-[#7C6A46]/10 text-[#7C6A46] animate-pulse">
            🕋
          </span>
          <h1 className="text-2xl md:text-3xl font-black font-arabic tracking-tight text-[#7C6A46]">تطبيق قرآني — Qurani</h1>
        </div>
        <p className="text-xs md:text-sm text-[#2D2D2D]/70 max-w-xl leading-relaxed">
          محاكاة تفاعلية لتطبيق تلاوة القرآن الكريم والخدمات الدينية على ساعة <strong className="text-[#7C6A46]">Samsung Galaxy Watch 8 Classic</strong> بالتزامن الفوري مع تطبيق الهاتف المرافق.
        </p>

        {/* View Switcher for mobile sizes */}
        <div className="flex md:hidden bg-white rounded-full p-1 mt-4 border border-[#E5E1D8] shadow-xs">
          <button 
            onClick={() => setActiveViewTab("watch")}
            className={`py-1.5 px-4 rounded-full text-xs font-arabic transition-all ${activeViewTab === "watch" ? "bg-[#7C6A46] text-white font-bold" : "text-[#2D2D2D]/60"}`}
          >
            ساعة اليد ⌚
          </button>
          <button 
            onClick={() => setActiveViewTab("both")}
            className={`py-1.5 px-4 rounded-full text-xs font-arabic transition-all ${activeViewTab === "both" ? "bg-[#7C6A46] text-white font-bold" : "text-[#2D2D2D]/60"}`}
          >
            عرض كلاهما
          </button>
          <button 
            onClick={() => setActiveViewTab("phone")}
            className={`py-1.5 px-4 rounded-full text-xs font-arabic transition-all ${activeViewTab === "phone" ? "bg-[#7C6A46] text-white font-bold" : "text-[#2D2D2D]/60"}`}
          >
            تطبيق الهاتف 📱
          </button>
        </div>
      </header>

      {/* Main Interactive Stage Grid */}
      <main className="w-full max-w-5xl flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-16 z-10 py-4">
        
        {/* Watch Panel (Column 1) */}
        <div 
          className={`flex-1 flex flex-col items-center justify-center transition-all duration-300 ${
            activeViewTab === "phone" ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Subheading Label */}
          <div className="mb-3 text-center">
            <h2 className="text-sm font-bold text-[#7C6A46] flex items-center gap-1.5 justify-center font-arabic">
              <span>⌚</span>
              <span>شاشة معصم اليد (Wear OS)</span>
            </h2>
            <p className="text-[10px] text-[#2D2D2D]/50 mt-0.5">شاشة AMOLED مخصصة وموفرة لطاقة البطارية</p>
          </div>

          <WatchSimulator 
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
            setBezelScrollTrigger={setBezelScrollTrigger}
            hapticPulse={hapticPulse}
            setHapticPulse={triggerHaptic}
            activeCity={activeCity}
            setActiveCity={setActiveCity}
            onAyahRead={handleAyahRead}
            currentKhatmaProgress={currentKhatmaProgress}
          />
        </div>

        {/* Sync connection beam (Hidden on mobile) */}
        <div className="hidden lg:flex flex-col items-center text-[#2D2D2D]/40 gap-1 opacity-70 select-none">
          <span className="text-xl font-bold tracking-widest animate-pulse text-[#7C6A46]">⇄</span>
          <span className="text-[9px] uppercase tracking-wider font-mono">Synced</span>
        </div>

        {/* Companion App Panel (Column 2) */}
        <div 
          className={`flex-1 flex flex-col items-center justify-center transition-all duration-300 ${
            activeViewTab === "watch" ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Subheading Label */}
          <div className="mb-3 text-center">
            <h2 className="text-sm font-bold text-[#7C6A46] flex items-center gap-1.5 justify-center font-arabic">
              <span>📱</span>
              <span>تطبيق الهاتف المرافق (Companion)</span>
            </h2>
            <p className="text-[10px] text-[#2D2D2D]/50 mt-0.5">تحكّم متكامل ومخطط الختمة والذكاء الاصطناعي</p>
          </div>

          <CompanionApp 
            settings={settings}
            setSettings={setSettings}
            bookmarks={bookmarks}
            setBookmarks={setBookmarks}
            currentScreen={currentScreen}
            setCurrentScreen={setCurrentScreen}
            selectedSurah={selectedSurah}
            setSelectedSurah={setSelectedSurah}
            totalAyahsRead={totalAyahsRead}
            totalMinutesRead={totalMinutesRead}
            readingStreak={readingStreak}
            khatmaPlan={khatmaPlan}
            setKhatmaPlan={setKhatmaPlan}
            currentKhatmaProgress={currentKhatmaProgress}
          />
        </div>

      </main>

      {/* Footer Credentials & Source Acknowledgement */}
      <footer className="w-full max-w-6xl border-t border-[#E5E1D8] py-4 mt-6 text-center text-[10px] text-[#2D2D2D]/60 z-10 flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="flex gap-2 items-center justify-center">
          <Shield size={10} className="text-[#7C6A46]" />
          <span className="font-arabic">مصحف المدينة الرقمي المعتمد — مجمع الملك فهد لطباعة المصحف الشريف</span>
        </div>
        <div className="font-mono opacity-80">
          Qurani Watch Simulator © {new Date().getFullYear()}
        </div>
      </footer>

    </div>
  );
}
