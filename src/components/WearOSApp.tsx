import React, { useState, useEffect, useRef } from "react";
import { 
  Book, Bookmark as BookmarkIcon, Search, Compass, Clock, 
  Settings, Volume2, Play, Pause, ChevronLeft, ChevronRight, 
  Plus, Minus, Trash2, Mic, RotateCcw, Info, Sparkles, Check, 
  Moon, Sun, Bell, VolumeX, ShieldAlert, Award, Calendar, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AppSettings, Bookmark, WearOSScreen, Surah, Ayah } from "../types";
import { SURAH_LIST, getAyahsForSurah, searchQuran, ADHKAR_LIST, Dhkr } from "../data/quranData";
import { getPrayerTimesForCity, getNextPrayerTime, CityPrayerTimes } from "../utils/prayerTimes";

interface WearOSAppProps {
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
  bezelScrollTrigger: number; // Trigger value incremented by rotating bezel
  setHapticPulse: (type: "light" | "medium" | "heavy") => void;
  activeCity: CityPrayerTimes;
  setActiveCity: (c: CityPrayerTimes) => void;
  onAyahRead?: (count: number) => void;
  currentKhatmaProgress: number;
}

export default function WearOSApp({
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
  setHapticPulse,
  activeCity,
  setActiveCity,
  onAyahRead,
  currentKhatmaProgress
}: WearOSAppProps) {
  // Screen States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ surah: Surah; ayah: Ayah }[]>([]);
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihTarget, setTasbihTarget] = useState(33);
  const [selectedDhkrCategory, setSelectedDhkrCategory] = useState<"morning" | "evening" | "post-prayer" | null>(null);
  const [activeDhkrIndex, setActiveDhkrIndex] = useState(0);
  const [dhkrCurrentCount, setDhkrCurrentCount] = useState(0);
  
  // Audio Playback
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioAyahNum, setAudioAyahNum] = useState<number | null>(null);

  // Compass Simulation State
  const [compassHeading, setCompassHeading] = useState(0);
  const [isCalibratingCompass, setIsCalibratingCompass] = useState(false);

  // Context Menu Modal
  const [contextMenuAyah, setContextMenuAyah] = useState<Ayah | null>(null);
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [tafsirModalAyah, setTafsirModalAyah] = useState<Ayah | null>(null);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const [shortClickPopup, setShortClickPopup] = useState<{
    visible: boolean;
    surahName: string;
    ayahNumber: number;
  }>({ visible: false, surahName: "", ayahNumber: 0 });

  // Dynamic loaded surah numbers in reader for infinite/continuous scrolling
  const [loadedSurahNumbers, setLoadedSurahNumbers] = useState<number[]>([]);

  useEffect(() => {
    if (selectedSurah && currentScreen === "reader") {
      // Initialize with selected surah if it's not already in list
      setLoadedSurahNumbers([selectedSurah]);
    }
  }, [selectedSurah, currentScreen]);

  // Sound Simulation using Web Audio API
  const playClickSound = (frequency = 1000, duration = 0.05) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio context block/unsupported fallback
    }
  };

  // Auto-dismiss short click info toast after 3 seconds
  useEffect(() => {
    if (shortClickPopup.visible) {
      const timer = setTimeout(() => {
        setShortClickPopup(prev => ({ ...prev, visible: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [shortClickPopup.visible]);

  // Bezel scroll interaction handler
  const prevBezelTrigger = useRef(bezelScrollTrigger);
  useEffect(() => {
    if (bezelScrollTrigger !== prevBezelTrigger.current) {
      const delta = bezelScrollTrigger - prevBezelTrigger.current;
      prevBezelTrigger.current = bezelScrollTrigger;

      // Haptic confirmation
      setHapticPulse("light");
      playClickSound(800, 0.03);

      if (currentScreen === "surah-list") {
        const listEl = document.getElementById("wear-surah-list");
        if (listEl) {
          listEl.scrollTop += delta * 40;
        }
      } else if (currentScreen === "reader" && selectedSurah) {
        const readerEl = document.getElementById("wear-reader-list");
        if (readerEl) {
          readerEl.scrollTop += delta * 50;
        }
      } else if (currentScreen === "settings" || currentScreen.startsWith("settings-")) {
        const settingsEl = document.getElementById("wear-settings-list");
        if (settingsEl) {
          settingsEl.scrollTop += delta * 45;
        }
      } else if (currentScreen === "bookmarks") {
        const el = document.getElementById("wear-bookmarks-list");
        if (el) el.scrollTop += delta * 45;
      } else if (currentScreen === "home") {
        // Can cycle shortcuts or elements
      } else if (currentScreen === "qibla") {
        // Rotate the compass simulated heading!
        setCompassHeading(prev => (prev + delta * 8 + 360) % 360);
      }
    }
  }, [bezelScrollTrigger, currentScreen, selectedSurah, setHapticPulse]);

  // Handle active city changes
  const prayerTimes = getPrayerTimesForCity(activeCity.cityName);
  const nextPrayer = getNextPrayerTime(prayerTimes);

  // Helper: Get theme classes
  const getThemeClass = () => {
    switch (settings.theme) {
      case "amoled":
        return { bg: "bg-black", bgHex: "#000000", text: "text-white", card: "bg-[#111111] border border-[#222222]", primary: "#FAF8F5" };
      case "dark":
        return { bg: "bg-[#1E1E1E]", bgHex: "#1E1E1E", text: "text-[#E5E5E5]", card: "bg-[#2D2D2D] border border-[#3E3E3E]", primary: "#E5E1D8" };
      case "light":
        return { bg: "bg-white", bgHex: "#ffffff", text: "text-[#2D2D2D]", card: "bg-[#FAF8F5] border border-[#E5E1D8]", primary: "#7C6A46" };
      case "beige":
        return { bg: "bg-[#F9F7F2]", bgHex: "#F9F7F2", text: "text-[#2D2D2D]", card: "bg-white border border-[#E5E1D8]", primary: "#7C6A46" };
      case "forest":
        return { bg: "bg-[#F2EFE9]", bgHex: "#F2EFE9", text: "text-[#3A4F3F]", card: "bg-white border border-[#D4CFC5]", primary: "#526E59" };
      case "royal":
        return { bg: "bg-[#FAF9F5]", bgHex: "#FAF9F5", text: "text-[#2D303D]", card: "bg-white border border-[#E3E1DB]", primary: "#5E6375" };
    }
  };

  const theme = getThemeClass();

  // Handle Bookmark adding / notes
  const handleAddBookmark = (keepMenuOpen?: boolean) => {
    if (!contextMenuAyah || !selectedSurah) return;
    const s = SURAH_LIST.find(item => item.number === selectedSurah)!;
    const exists = bookmarks.find(b => b.surahNumber === selectedSurah && b.ayahNumber === contextMenuAyah.number);
    
    if (exists) {
      // Remove
      setBookmarks(prev => prev.filter(b => b.id !== exists.id));
      setHapticPulse("medium");
    } else {
      // Add
      const newB: Bookmark = {
        id: `${selectedSurah}-${contextMenuAyah.number}-${Date.now()}`,
        surahNumber: selectedSurah,
        surahName: s.name,
        ayahNumber: contextMenuAyah.number,
        note: bookmarkNote || undefined,
        createdAt: new Date().toLocaleDateString("ar-SA")
      };
      setBookmarks(prev => [newB, ...prev]);
      setHapticPulse("heavy");
      playClickSound(1200, 0.1);
    }
    setBookmarkNote("");
    if (!keepMenuOpen) {
      setContextMenuVisible(false);
    }
  };

  // Render Time top of circular watch face
  const [timeStr, setTimeStr] = useState("12:00");
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit", hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className={`w-full h-full relative font-sans select-none overflow-hidden ${theme.bg} ${theme.text} flex flex-col items-center justify-between text-center ${currentScreen === "reader" ? "p-0" : "p-6"}`}
      style={{
        clipPath: "circle(50% at 50% 50%)" // Make absolutely certain inner screen looks perfectly circular
      }}
    >
      {/* Dynamic Status Bar - Hidden during reading for distraction-free reading */}
      {currentScreen !== "reader" && (
        <div className="absolute top-1.5 left-0 right-0 h-7 flex justify-center items-center z-30 font-mono text-[10px] tracking-widest gap-2 bg-gradient-to-b from-black/40 to-transparent">
          <Clock size={10} className="animate-pulse" style={{ color: theme.primary }} />
          <span>{timeStr}</span>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
        </div>
      )}

      {/* Screen Wrapper with Transition Animations */}
      <div className={`w-full h-full overflow-hidden flex flex-col justify-center items-center relative z-10 ${currentScreen === "reader" ? "pt-0 pb-0 px-0" : "pt-6 pb-2 px-1"}`}>
        <AnimatePresence mode="wait">
          {currentScreen === "home" && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full h-full flex flex-col justify-between py-2 items-center text-center relative"
            >
              {/* Top Summary / Complication Ring */}
              <div className="mt-1 flex flex-col items-center">
                <div className="text-[11px] font-medium opacity-85" style={{ color: theme.primary }}>قرآني • Wear OS</div>
                <div className="text-[16px] font-bold font-arabic leading-tight mt-0.5 text-amber-500">مصحف المدينة</div>
              </div>

              {/* Central Dynamic Khatma Circular Ring & Reading Status */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="48" stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="56" 
                    cy="56" 
                    r="48" 
                    stroke={theme.primary} 
                    strokeWidth="7" 
                    fill="transparent" 
                    strokeDasharray={2 * Math.PI * 48}
                    strokeDashoffset={2 * Math.PI * 48 * (1 - currentKhatmaProgress / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="flex flex-col items-center text-center z-10">
                  <span className="text-[20px] font-bold text-amber-500 tracking-tight">{Math.round(currentKhatmaProgress)}%</span>
                  <span className="text-[8px] opacity-70">الختمة الحالية</span>
                </div>
              </div>

              {/* Home Shortcuts Layout */}
              <div className="grid grid-cols-3 gap-2.5 px-3 w-full justify-center">
                <button 
                  onClick={() => { setCurrentScreen("surah-list"); setHapticPulse("light"); }}
                  className="p-2 rounded-full flex items-center justify-center bg-amber-500/10 hover:bg-amber-500/20 text-amber-500"
                  title="المصحف"
                >
                  <Book size={14} />
                </button>
                <button 
                  onClick={() => { setCurrentScreen("bookmarks"); setHapticPulse("light"); }}
                  className="p-2 rounded-full flex items-center justify-center bg-blue-500/10 hover:bg-blue-500/20 text-blue-500"
                  title="العلامات"
                >
                  <BookmarkIcon size={14} />
                </button>
                <button 
                  onClick={() => { setCurrentScreen("adhkar"); setHapticPulse("light"); }}
                  className="p-2 rounded-full flex items-center justify-center bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500"
                  title="الأذكار"
                >
                  <Sun size={14} />
                </button>
              </div>

              {/* Bottom Quick Bar */}
              <div className="mb-0 flex items-center gap-1.5 justify-center">
                <button 
                  onClick={() => { setCurrentScreen("search"); setHapticPulse("light"); }} 
                  className="p-1 rounded-full text-gray-400 hover:text-white"
                >
                  <Search size={11} />
                </button>
                <span className="text-[8px] text-gray-400">|</span>
                <button 
                  onClick={() => { setCurrentScreen("settings"); setHapticPulse("light"); }} 
                  className="p-1 rounded-full text-gray-400 hover:text-white animate-spin-slow"
                >
                  <Settings size={11} />
                </button>
              </div>
            </motion.div>
          )}

          {currentScreen === "surah-list" && (
            <motion.div 
              key="surah-list"
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("home"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">فهرس السور</span>
                <button 
                  onClick={() => { setCurrentScreen("search"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <Search size={12} />
                </button>
              </div>

              {/* Circular Scaled List Simulation */}
              <div 
                id="wear-surah-list"
                className="w-full flex-1 overflow-y-auto mt-1 scrollbar-none px-4 space-y-1 pb-10"
              >
                {SURAH_LIST.map((surah) => (
                  <button
                    key={surah.number}
                    onClick={() => {
                      setSelectedSurah(surah.number);
                      setCurrentScreen("reader");
                      setHapticPulse("medium");
                    }}
                    className="w-full py-1.5 px-3 rounded-xl flex items-center justify-between transition-all bg-white/5 active:bg-white/15 border border-transparent active:border-amber-500/40 text-right"
                  >
                    <div className="text-left font-mono">
                      <div className="text-[10px] font-bold" style={{ color: theme.primary }}>#{surah.number}</div>
                      <div className="text-[8px] text-gray-400 uppercase tracking-tight">{surah.englishName}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13px] font-bold font-arabic text-amber-400">{surah.name}</div>
                      <div className="text-[8px] text-gray-400">{surah.numberOfAyahs} آية • {surah.revelationType === "Meccan" ? "مكية" : "مدنية"}</div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {currentScreen === "reader" && selectedSurah && (
            <motion.div 
              key="reader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full h-full flex flex-col justify-center items-center relative"
            >
              {/* Spherical top & bottom gradient fade-out to give the requested narrow-at-top, clear-middle, narrow-at-bottom feel */}
              <div 
                className="absolute top-0 left-0 right-0 h-14 pointer-events-none z-20"
                style={{
                  background: `linear-gradient(to bottom, ${theme?.bgHex || '#000000'} 15%, transparent 100%)`
                }}
              />
              <div 
                className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none z-20"
                style={{
                  background: `linear-gradient(to top, ${theme?.bgHex || '#000000'} 20%, transparent 100%)`
                }}
              />

              {/* Reader Content Area - fills 100% of the circular face */}
              <div 
                id="wear-reader-list"
                className="w-full h-full overflow-y-auto scrollbar-none pt-7 pb-10 px-4 text-center select-text"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  const threshold = 180; // pixels from the bottom

                  // If scrolled near bottom, load the next Surah
                  if (target.scrollHeight - target.scrollTop - target.clientHeight < threshold) {
                    const last = loadedSurahNumbers[loadedSurahNumbers.length - 1];
                    if (last && last < 114 && !loadedSurahNumbers.includes(last + 1)) {
                      setHapticPulse("light");
                      setLoadedSurahNumbers(prev => [...prev, last + 1]);
                    }
                  }

                  // If scrolled near top, load the previous Surah
                  if (target.scrollTop < 50) {
                    const first = loadedSurahNumbers[0];
                    if (first && first > 1 && !loadedSurahNumbers.includes(first - 1)) {
                      const oldScrollHeight = target.scrollHeight;
                      const oldScrollTop = target.scrollTop;

                      setTimeout(() => {
                        const newScrollHeight = target.scrollHeight;
                        target.scrollTop = oldScrollTop + (newScrollHeight - oldScrollHeight);
                      }, 0);

                      setHapticPulse("light");
                      setLoadedSurahNumbers(prev => [first - 1, ...prev]);
                    }
                  }

                  // Real-time track which Surah is prominent in the middle of the viewport
                  const sections = target.querySelectorAll(".surah-section");
                  let closestSurah: number | null = null;
                  let minDistance = Infinity;
                  const containerCenter = target.getBoundingClientRect().top + target.clientHeight / 2;

                  sections.forEach((sec) => {
                    const rect = sec.getBoundingClientRect();
                    const sectionCenter = rect.top + rect.height / 2;
                    const distance = Math.abs(sectionCenter - containerCenter);
                    if (distance < minDistance) {
                      minDistance = distance;
                      const surahIdAttr = sec.getAttribute("data-surah-number");
                      if (surahIdAttr) {
                        closestSurah = parseInt(surahIdAttr, 10);
                      }
                    }
                  });

                  if (closestSurah && closestSurah !== selectedSurah) {
                    setSelectedSurah(closestSurah);
                  }
                }}
                style={{
                  lineHeight: settings.lineSpacing,
                  fontSize: `${settings.fontSize}px`,
                  fontFamily: settings.fontFamily === "amiri" 
                    ? "Amiri, serif" 
                    : settings.fontFamily === "cairo" 
                      ? "Cairo, sans-serif" 
                      : settings.fontFamily === "tajawal" 
                        ? "Tajawal, sans-serif" 
                        : "system-ui, sans-serif",
                  textAlign: "center"
                }}
              >
                {loadedSurahNumbers.map((surahNum) => {
                  const surahInfo = SURAH_LIST.find(s => s.number === surahNum);
                  const ayahs = getAyahsForSurah(surahNum);

                  return (
                    <div 
                      key={surahNum} 
                      className="surah-section mb-8 first:mt-3" 
                      data-surah-number={surahNum}
                    >
                      {/* Surah Separator / Header inside the scroll flow */}
                      <div className="py-4 my-2 border-y border-amber-500/10 text-center select-none">
                        <h2 className="text-[14px] font-bold font-arabic text-amber-400">
                          سورة {surahInfo?.name}
                        </h2>
                        <p className="text-[8px] text-gray-400 font-sans tracking-wide mt-0.5">
                          {surahInfo?.englishName} • {surahInfo?.numberOfAyahs} آية
                        </p>
                      </div>

                      {/* Basmala (Skip if Surah 9 or Surah 1) */}
                      {surahNum !== 1 && surahNum !== 9 && (
                        <div className="py-2 border-b border-amber-500/10 text-center text-amber-500/90 text-[15px] font-arabic leading-relaxed mb-3 select-none">
                          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </div>
                      )}

                      <div className="inline font-arabic leading-relaxed break-words text-center" style={{ direction: "rtl" }}>
                        {ayahs.map((ayah) => {
                          const isBookmarked = bookmarks.some(b => b.surahNumber === surahNum && b.ayahNumber === ayah.number);

                          return (
                            <span
                              key={`${surahNum}-${ayah.number}`}
                              onContextMenu={(e) => {
                                e.preventDefault();
                              }}
                              onMouseDown={(e) => {
                                const target = e.currentTarget;
                                (target as any)._isLongPress = false;
                                const timer = setTimeout(() => {
                                  (target as any)._isLongPress = true;
                                  setContextMenuAyah(ayah);
                                  setContextMenuVisible(true);
                                  setHapticPulse("medium");
                                }, 600);
                                (target as any)._longPressTimer = timer;
                              }}
                              onMouseUp={(e) => {
                                const target = e.currentTarget;
                                clearTimeout((target as any)._longPressTimer);
                              }}
                              onTouchStart={(e) => {
                                const target = e.currentTarget;
                                (target as any)._isLongPress = false;
                                const timer = setTimeout(() => {
                                  (target as any)._isLongPress = true;
                                  setContextMenuAyah(ayah);
                                  setContextMenuVisible(true);
                                  setHapticPulse("medium");
                                }, 600);
                                (target as any)._longPressTimer = timer;
                              }}
                              onTouchEnd={(e) => {
                                const target = e.currentTarget;
                                clearTimeout((target as any)._longPressTimer);
                              }}
                              onClick={(e) => {
                                const target = e.currentTarget;
                                if ((target as any)._isLongPress) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  return;
                                }
                                // Increment Khatma progress
                                setSelectedAyah(ayah.number);
                                setSelectedSurah(surahNum);
                                if (onAyahRead) onAyahRead(1);

                                const sName = surahInfo?.name || "";
                                setShortClickPopup({
                                  visible: true,
                                  surahName: sName,
                                  ayahNumber: ayah.number
                                });
                                setHapticPulse("light");
                                playClickSound(950, 0.04);
                              }}
                              className={`inline transition-all cursor-pointer px-0.5 rounded-xs hover:bg-amber-500/10 active:bg-amber-500/20 ${
                                isBookmarked ? "border-b-2 border-blue-400 font-bold" : ""
                              }`}
                              style={{
                                color: settings.textColor && settings.textColor !== "default" ? settings.textColor : undefined
                              }}
                            >
                              {ayah.text}

                              {/* Beautiful inline ornamental verse indicator with very small verse number */}
                              <span className="inline-flex items-center justify-center font-mono text-[9px] text-amber-500/90 bg-amber-500/10 rounded-full w-4.5 h-4.5 mx-1.5 align-middle select-none border border-amber-500/30 font-bold">
                                {ayah.number}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="py-6 text-[9px] text-gray-400 font-arabic select-none">
                  نهاية السورة • تقبل الله طاعتكم
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "bookmarks" && (
            <motion.div 
              key="bookmarks"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -100 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("home"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">العلامات المرجعية</span>
                <span className="text-[10px] font-mono text-gray-400">({bookmarks.length})</span>
              </div>

              {/* Bookmarks List */}
              <div 
                id="wear-bookmarks-list"
                className="w-full flex-1 overflow-y-auto mt-1 scrollbar-none px-4 space-y-1 pb-10"
              >
                {bookmarks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                    <BookmarkIcon size={24} className="opacity-40 mb-1" />
                    <span className="text-[10px] leading-relaxed">لا توجد علامات مرجعية حالياً. أضف علامة بالضغط على الآية.</span>
                  </div>
                ) : (
                  bookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="w-full p-2 rounded-xl bg-white/5 active:bg-white/10 border border-transparent hover:border-blue-500/20 text-right flex flex-col gap-1 relative"
                    >
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => {
                            setBookmarks(prev => prev.filter(item => item.id !== b.id));
                            setHapticPulse("medium");
                          }}
                          className="p-1 text-red-500/70 hover:text-red-500 active:scale-90"
                        >
                          <Trash2 size={11} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSurah(b.surahNumber);
                            setSelectedAyah(b.ayahNumber);
                            setCurrentScreen("reader");
                            setHapticPulse("medium");
                          }}
                          className="text-right flex-1"
                        >
                          <span className="text-[11px] font-bold font-arabic text-amber-400">سورة {b.surahName} ({b.ayahNumber})</span>
                        </button>
                      </div>
                      {b.note && (
                        <p className="text-[8px] text-blue-400 font-arabic italic text-right mt-0.5 border-t border-white/5 pt-0.5">
                          {b.note}
                        </p>
                      )}
                      <span className="text-[7px] text-gray-400 text-left font-mono">{b.createdAt}</span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {currentScreen === "search" && (
            <motion.div 
              key="search"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Search Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("home"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">البحث في المصحف</span>
                <div className="w-4"></div>
              </div>

              {/* Search Bar & Voice Input Control */}
              <div className="w-full px-3 mt-1.5 flex gap-1 items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchResults(searchQuran(e.target.value));
                  }}
                  placeholder="ابحث عن آية أو سورة..."
                  className="flex-1 py-1 px-2.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-right focus:outline-none focus:border-amber-500/50"
                  dir="rtl"
                />
                <button 
                  onClick={() => {
                    setIsVoiceSearching(true);
                    setHapticPulse("medium");
                    // Simulate Voice Recognition
                    setTimeout(() => {
                      const voiceQueries = ["الحمد لله", "أحد", "الناس", "سبع سموات", "الملك"];
                      const randomQuery = voiceQueries[Math.floor(Math.random() * voiceQueries.length)];
                      setSearchQuery(randomQuery);
                      setSearchResults(searchQuran(randomQuery));
                      setIsVoiceSearching(false);
                      setHapticPulse("heavy");
                      playClickSound(1000, 0.1);
                    }, 2000);
                  }}
                  className={`p-1.5 rounded-full ${isVoiceSearching ? "bg-red-500/25 text-red-500 animate-bounce" : "bg-white/5 text-gray-400 hover:text-white"}`}
                >
                  <Mic size={12} />
                </button>
              </div>

              {/* Search Results */}
              <div className="w-full flex-1 overflow-y-auto mt-1 scrollbar-none px-3 space-y-1 pb-10">
                {isVoiceSearching ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <span className="text-[10px] text-amber-500 animate-pulse font-bold">جاري التعرف على صوتك...</span>
                    <span className="text-[8px] text-gray-400 mt-1">تحدث بالآية الآن بالفصحى</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
                    <Search size={18} className="opacity-35 mb-1" />
                    <span className="text-[9px]">أدخل كلمة البحث لرؤية النتائج</span>
                  </div>
                ) : (
                  searchResults.map((res, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSelectedSurah(res.surah.number);
                        setSelectedAyah(res.ayah.number);
                        setCurrentScreen("reader");
                        setHapticPulse("medium");
                      }}
                      className="w-full p-2 rounded-xl bg-white/5 hover:bg-white/10 text-right flex flex-col gap-0.5 border border-transparent hover:border-amber-500/20"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[7px] text-amber-500/75">آية {res.ayah.number}</span>
                        <span className="text-[9px] font-bold font-arabic text-amber-400">سورة {res.surah.name}</span>
                      </div>
                      <p className="text-[10px] font-arabic text-right leading-relaxed line-clamp-2">
                        {res.ayah.text}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {currentScreen === "adhkar" && (
            <motion.div 
              key="adhkar"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("home"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">الأذكار والذكر</span>
                <button 
                  onClick={() => { setCurrentScreen("tasbih"); setHapticPulse("light"); }}
                  className="p-1.5 text-emerald-400 bg-emerald-500/10 rounded-full hover:bg-emerald-500/20"
                  title="المسبحة"
                >
                  📿
                </button>
              </div>

              {/* Categories Grid list */}
              <div className="w-full flex-1 overflow-y-auto mt-2 scrollbar-none px-4 space-y-1.5 pb-8">
                {selectedDhkrCategory === null ? (
                  <>
                    <button
                      onClick={() => {
                        setSelectedDhkrCategory("morning");
                        setActiveDhkrIndex(0);
                        setDhkrCurrentCount(0);
                        setHapticPulse("medium");
                      }}
                      className="w-full p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-right flex justify-between items-center"
                    >
                      <span className="text-[10px] text-gray-400 font-mono">2 أذكار</span>
                      <span className="text-[12px] font-bold font-arabic text-amber-400">🌅 أذكار الصباح</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedDhkrCategory("evening");
                        setActiveDhkrIndex(0);
                        setDhkrCurrentCount(0);
                        setHapticPulse("medium");
                      }}
                      className="w-full p-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-right flex justify-between items-center"
                    >
                      <span className="text-[10px] text-gray-400 font-mono">2 أذكار</span>
                      <span className="text-[12px] font-bold font-arabic text-blue-400">🌙 أذكار المساء</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedDhkrCategory("post-prayer");
                        setActiveDhkrIndex(0);
                        setDhkrCurrentCount(0);
                        setHapticPulse("medium");
                      }}
                      className="w-full p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-right flex justify-between items-center"
                    >
                      <span className="text-[10px] text-gray-400 font-mono">2 أذكار</span>
                      <span className="text-[12px] font-bold font-arabic text-emerald-400">🕌 بعد الصلاة</span>
                    </button>
                  </>
                ) : (
                  /* Active Reciting View */
                  <div className="w-full flex flex-col gap-2 pt-1 items-center">
                    <div className="flex justify-between items-center w-full px-1 border-b border-white/5 pb-1">
                      <button 
                        onClick={() => { setSelectedDhkrCategory(null); setHapticPulse("light"); }}
                        className="text-[9px] text-amber-500 hover:underline"
                      >
                        رجوع للقائمة
                      </button>
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                        {selectedDhkrCategory === "morning" ? "الصباح" : selectedDhkrCategory === "evening" ? "المساء" : "بعد الصلاة"}
                      </span>
                    </div>

                    {/* Active Dhkr Content */}
                    {(() => {
                      const activeAdhkars = ADHKAR_LIST.filter(item => item.category === selectedDhkrCategory);
                      const currentAdhkr = activeAdhkars[activeDhkrIndex];
                      if (!currentAdhkr) return null;

                      return (
                        <div className="w-full flex flex-col items-center">
                          <p className="text-[11px] font-arabic leading-relaxed text-right text-gray-200 py-1 max-h-24 overflow-y-auto px-1 bg-white/5 rounded-lg border border-white/5">
                            {currentAdhkr.text}
                          </p>

                          {/* Dynamic Click Counter Button */}
                          <button
                            onClick={() => {
                              setHapticPulse("light");
                              playClickSound(1000, 0.05);
                              if (dhkrCurrentCount < currentAdhkr.count - 1) {
                                setDhkrCurrentCount(prev => prev + 1);
                              } else {
                                // Go to next dhkr
                                setHapticPulse("heavy");
                                playClickSound(1400, 0.1);
                                if (activeDhkrIndex < activeAdhkars.length - 1) {
                                  setActiveDhkrIndex(prev => prev + 1);
                                  setDhkrCurrentCount(0);
                                } else {
                                  // Finished!
                                  setSelectedDhkrCategory(null);
                                  setHapticPulse("heavy");
                                  alert("تقبل الله طاعتكم! أكملت تلاوة الأذكار بنجاح 🌟");
                                }
                              }
                            }}
                            className="w-16 h-16 rounded-full flex flex-col items-center justify-center bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-emerald-500 text-emerald-500 mt-2 active:scale-95"
                          >
                            <span className="text-[18px] font-bold font-mono leading-none">{dhkrCurrentCount}</span>
                            <span className="text-[8px] opacity-75 mt-0.5">/ {currentAdhkr.count}</span>
                          </button>

                          <div className="flex gap-2.5 mt-2 justify-center w-full">
                            <span className="text-[7px] text-gray-400 font-mono">مصدر: {currentAdhkr.source}</span>
                            <span className="text-[7px] text-gray-400">•</span>
                            <span className="text-[7px] text-gray-400 font-mono">({activeDhkrIndex + 1} من {activeAdhkars.length})</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {currentScreen === "tasbih" && (
            <motion.div 
              key="tasbih"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("adhkar"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">المسبحة الرقمية</span>
                <button 
                  onClick={() => { setTasbihCount(0); setHapticPulse("medium"); }}
                  className="p-1 text-red-500 hover:text-red-400"
                  title="تصفير"
                >
                  <RotateCcw size={12} />
                </button>
              </div>

              {/* Target Selectors */}
              <div className="flex gap-2 mt-2 w-full justify-center">
                <button 
                  onClick={() => { setTasbihTarget(33); setHapticPulse("light"); }}
                  className={`px-2.5 py-0.5 rounded-full text-[8px] font-mono font-bold transition-all ${tasbihTarget === 33 ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-400"}`}
                >
                  33 تسبيحة
                </button>
                <button 
                  onClick={() => { setTasbihTarget(100); setHapticPulse("light"); }}
                  className={`px-2.5 py-0.5 rounded-full text-[8px] font-mono font-bold transition-all ${tasbihTarget === 100 ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-400"}`}
                >
                  100 تسبيحة
                </button>
                <button 
                  onClick={() => { setTasbihTarget(999); setHapticPulse("light"); }}
                  className={`px-2.5 py-0.5 rounded-full text-[8px] font-mono font-bold transition-all ${tasbihTarget === 999 ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-400"}`}
                >
                  مفتوح ∞
                </button>
              </div>

              {/* Click Counter Area */}
              <div 
                onClick={() => {
                  setHapticPulse("medium");
                  playClickSound(1000, 0.04);
                  if (tasbihCount < tasbihTarget) {
                    setTasbihCount(prev => prev + 1);
                    // Haptic alert at completion of sets of 33
                    if ((tasbihCount + 1) % 33 === 0) {
                      setHapticPulse("heavy");
                      playClickSound(1300, 0.2);
                    }
                  } else {
                    // Over target reset/alert
                    setHapticPulse("heavy");
                    setTasbihCount(1);
                  }
                }}
                className="w-28 h-28 rounded-full border-4 border-dashed border-emerald-500/40 flex flex-col items-center justify-center bg-emerald-500/5 cursor-pointer hover:bg-emerald-500/10 active:scale-95 transition-all mt-3 relative"
              >
                <div className="absolute inset-0.5 rounded-full border border-emerald-500/10 animate-pulse"></div>
                <span className="text-[32px] font-bold font-mono text-emerald-400 leading-none">{tasbihCount}</span>
                <span className="text-[8px] text-gray-400 mt-1 uppercase tracking-wider">
                  {tasbihTarget === 999 ? "تسبيح مستمر" : `هدف ${tasbihTarget}`}
                </span>
              </div>

              {/* Bottom Quick Phrase Selector */}
              <div className="mt-2 text-[10px] font-arabic text-amber-500 font-bold leading-tight">
                {tasbihCount < 33 ? "سُبْحَانَ اللَّهِ" : tasbihCount < 66 ? "الْحَمْدُ لِلَّهِ" : "اللَّهُ أَكْبَرُ"}
              </div>
            </motion.div>
          )}



          {currentScreen === "settings" && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("home"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[12px] font-bold font-arabic text-amber-500">إعدادات الساعة</span>
                <div className="w-4"></div>
              </div>

              {/* Settings Scrollable list */}
              <div 
                id="wear-settings-list"
                className="w-full flex-1 overflow-y-auto mt-1.5 scrollbar-none px-4 space-y-1 pb-10"
              >
                <button
                  onClick={() => { setCurrentScreen("settings-reading"); setHapticPulse("light"); }}
                  className="w-full py-2 px-3 rounded-lg bg-white/5 active:bg-white/10 text-right flex justify-between items-center text-[10px]"
                >
                  <ChevronRight size={12} className="text-gray-400" />
                  <span className="font-bold font-arabic text-amber-400">📖 إعدادات القراءة</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen("settings-appearance"); setHapticPulse("light"); }}
                  className="w-full py-2 px-3 rounded-lg bg-white/5 active:bg-white/10 text-right flex justify-between items-center text-[10px]"
                >
                  <ChevronRight size={12} className="text-gray-400" />
                  <span className="font-bold font-arabic text-blue-400">🎨 إعدادات المظهر</span>
                </button>

                <button
                  onClick={() => { setCurrentScreen("settings-notifications"); setHapticPulse("light"); }}
                  className="w-full py-2 px-3 rounded-lg bg-white/5 active:bg-white/10 text-right flex justify-between items-center text-[10px]"
                >
                  <ChevronRight size={12} className="text-gray-400" />
                  <span className="font-bold font-arabic text-emerald-400">🔔 الإشعارات والاهتزاز</span>
                </button>

                <div className="pt-2 text-[7px] text-gray-500">
                  قرآني الإصدار v1.0.0 • مجمع الملك فهد
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "settings-reading" && (
            <motion.div 
              key="settings-reading"
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("settings"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[11px] font-bold font-arabic text-amber-500">إعدادات القراءة</span>
                <div className="w-4"></div>
              </div>

              <div id="wear-settings-list" className="w-full flex-1 overflow-y-auto mt-2 scrollbar-none px-4 space-y-2 pb-10">
                {/* Font Size adjuster */}
                <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-1 w-full text-right">
                  <span className="text-[9px] font-bold text-gray-400">حجم خط الآيات</span>
                  <div className="flex justify-between items-center mt-0.5">
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, fontSize: Math.max(12, prev.fontSize - 1) }))}
                      className="p-1 bg-white/5 rounded-full hover:bg-white/10 text-amber-500"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="font-mono text-[11px] font-bold">{settings.fontSize}px</span>
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, fontSize: Math.min(36, prev.fontSize + 1) }))}
                      className="p-1 bg-white/5 rounded-full hover:bg-white/10 text-amber-500"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                {/* Font Family selector */}
                <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-1 w-full text-right">
                  <span className="text-[9px] font-bold text-gray-400">نوع خط الآيات</span>
                  <select 
                    value={settings.fontFamily || "amiri"} 
                    onChange={(e) => setSettings(prev => ({ ...prev, fontFamily: e.target.value }))}
                    className="w-full py-1 px-2.5 bg-black rounded border border-white/10 text-[9px] font-arabic mt-1 text-amber-500 focus:outline-none"
                  >
                    <option value="amiri">خط أميري (مصحفي عريق)</option>
                    <option value="cairo">خط كيرو (حديث بسيط)</option>
                    <option value="tajawal">خط تجول (كوفي أنيق)</option>
                    <option value="system">خط النظام التلقائي</option>
                  </select>
                </div>

                {/* Text Color selector */}
                <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-1 w-full text-right">
                  <span className="text-[9px] font-bold text-gray-400">لون خط الآيات</span>
                  <select 
                    value={settings.textColor || "default"} 
                    onChange={(e) => setSettings(prev => ({ ...prev, textColor: e.target.value }))}
                    className="w-full py-1 px-2.5 bg-black rounded border border-white/10 text-[9px] font-arabic mt-1 text-amber-500 focus:outline-none"
                  >
                    <option value="default">تلقائي حسب الثيم</option>
                    <option value="#FFFFFF">أبيض ناصع ⚪</option>
                    <option value="#F5C542">ذهبي دافئ 🟡</option>
                    <option value="#E5D9C3">كريمي مريح 🟤</option>
                    <option value="#1E1E1E">أسود داكن ⚫</option>
                  </select>
                </div>

                {/* Line Spacing adjuster */}
                <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-1 w-full text-right">
                  <span className="text-[9px] font-bold text-gray-400">تباعد الأسطر</span>
                  <div className="flex justify-between items-center mt-0.5">
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, lineSpacing: Math.max(1.0, prev.lineSpacing - 0.1) }))}
                      className="p-1 bg-white/5 rounded-full hover:bg-white/10 text-amber-500"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="font-mono text-[11px] font-bold">{settings.lineSpacing.toFixed(1)}x</span>
                    <button 
                      onClick={() => setSettings(prev => ({ ...prev, lineSpacing: Math.min(2.5, prev.lineSpacing + 0.1) }))}
                      className="p-1 bg-white/5 rounded-full hover:bg-white/10 text-amber-500"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "settings-appearance" && (
            <motion.div 
              key="settings-appearance"
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              {/* Header */}
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("settings"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[11px] font-bold font-arabic text-amber-500">إعدادات المظهر</span>
                <div className="w-4"></div>
              </div>

              <div id="wear-settings-list" className="w-full flex-1 overflow-y-auto mt-2 scrollbar-none px-4 space-y-2 pb-10">
                {/* Theme Selector */}
                <div className="bg-white/5 p-2 rounded-xl flex flex-col gap-1 w-full text-right">
                  <span className="text-[9px] font-bold text-gray-400">ثيم الشاشة الرئيسي</span>
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {[
                      { val: "amoled", label: "أموليد" },
                      { val: "dark", label: "داكن" },
                      { val: "beige", label: "مصحفي" },
                      { val: "light", label: "فاتح" },
                      { val: "forest", label: "غابة" },
                      { val: "royal", label: "ملكي" }
                    ].map((th) => (
                      <button
                        key={th.val}
                        onClick={() => setSettings(prev => ({ ...prev, theme: th.val as any }))}
                        className={`py-1 rounded text-[9px] font-arabic transition-all ${settings.theme === th.val ? "bg-amber-500 text-black font-bold" : "bg-white/5"}`}
                      >
                        {th.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zebra Stripes toggler */}
                <div className="bg-white/5 p-2.5 rounded-xl flex justify-between items-center w-full text-right">
                  <input 
                    type="checkbox" 
                    checked={settings.zebraStripes}
                    onChange={(e) => setSettings(prev => ({ ...prev, zebraStripes: e.target.checked }))}
                    className="w-3.5 h-3.5 accent-amber-500"
                  />
                  <span className="text-[9px] font-bold text-gray-400">تفعيل تقسيم الألوان (Zebra)</span>
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === "settings-notifications" && (
            <motion.div 
              key="settings-notifications"
              className="w-full h-full flex flex-col justify-start py-1 items-center relative"
            >
              <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-3 mt-1.5">
                <button 
                  onClick={() => { setCurrentScreen("settings"); setHapticPulse("light"); }}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[11px] font-bold font-arabic text-amber-500">الإشعارات</span>
                <div className="w-4"></div>
              </div>

              <div id="wear-settings-list" className="w-full flex-1 overflow-y-auto mt-2 scrollbar-none px-4 space-y-2 pb-10">
                <div className="bg-white/5 p-2.5 rounded-xl flex justify-between items-center w-full text-right">
                  <input 
                    type="checkbox" 
                    checked={settings.hapticEnabled}
                    onChange={(e) => setSettings(prev => ({ ...prev, hapticEnabled: e.target.checked }))}
                    className="w-3.5 h-3.5 accent-amber-500"
                  />
                  <span className="text-[9px] font-bold text-gray-400">تفعيل الاهتزاز الحسي (Haptics)</span>
                </div>

                <div className="bg-white/5 p-2.5 rounded-xl flex justify-between items-center w-full text-right">
                  <input 
                    type="checkbox" 
                    checked={settings.prayerAthan}
                    onChange={(e) => setSettings(prev => ({ ...prev, prayerAthan: e.target.checked }))}
                    className="w-3.5 h-3.5 accent-amber-500"
                  />
                  <span className="text-[9px] font-bold text-gray-400">إشعارات مواقيت الصلاة والأذان</span>
                </div>
              </div>
            </motion.div>
          )}

         </AnimatePresence>
      </div>

      {/* Context Menu Modal Overlay inside circular canvas - 3-button floating horizontal toolbar at the bottom */}
      {contextMenuVisible && contextMenuAyah && (
        <>
          {/* Completely transparent overlay to close on any click outside */}
          <div 
            onClick={() => setContextMenuVisible(false)} 
            className="absolute inset-0 bg-transparent z-40 cursor-default" 
          />
          
          {/* Three-icon elegant pill aligned near the bottom of the watch face, styled to keep background text fully visible */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-black/95 border border-amber-500/40 px-3.5 py-2 rounded-full flex flex-row items-center justify-between gap-5 shadow-2xl z-45 animate-fade-in pointer-events-auto min-w-[140px]" style={{ direction: "ltr" }}>
            {/* Left Icon: Plus (+) to zoom-in */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSettings(prev => ({ ...prev, fontSize: Math.min(36, prev.fontSize + 1) }));
                setHapticPulse("light");
                playClickSound(1050, 0.05);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 active:bg-white/20 text-white transition-all flex items-center justify-center"
              title="تكبير الخط"
            >
              <Plus size={16} />
            </button>

            {/* Middle Icon: Bookmark Toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAddBookmark(true); // Toggle and keep menu open so state is visible
              }}
              className={`p-1.5 rounded-full transition-all flex items-center justify-center ${
                bookmarks.some(b => b.surahNumber === selectedSurah && b.ayahNumber === contextMenuAyah.number)
                  ? "text-amber-500 bg-amber-500/10 scale-110" 
                  : "text-white/80 hover:bg-white/10"
              }`}
              title="إشارة مرجعية"
            >
              <BookmarkIcon 
                size={16} 
                fill={bookmarks.some(b => b.surahNumber === selectedSurah && b.ayahNumber === contextMenuAyah.number) ? "currentColor" : "none"} 
              />
            </button>

            {/* Right Icon: Minus (-) to zoom-out */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSettings(prev => ({ ...prev, fontSize: Math.max(12, prev.fontSize - 1) }));
                setHapticPulse("light");
                playClickSound(850, 0.05);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 active:bg-white/20 text-white transition-all flex items-center justify-center"
              title="تصغير الخط"
            >
              <Minus size={16} />
            </button>
          </div>
        </>
      )}

      {/* Short Click Popup (Surah Name and Ayah Number) - Floating translucent badge without any dimming backdrop */}
      {shortClickPopup.visible && (
        <div 
          onClick={() => setShortClickPopup(prev => ({ ...prev, visible: false }))}
          className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/90 border border-amber-500/40 px-3.5 py-1.5 rounded-full flex items-center justify-center gap-2 shadow-2xl z-40 cursor-pointer animate-fade-in pointer-events-auto max-w-[190px]"
        >
          <span className="text-[10px] font-bold font-arabic text-amber-400">سورة {shortClickPopup.surahName}</span>
          <span className="text-gray-600 text-[9px]">|</span>
          <span className="text-[10px] font-arabic text-white">الآية {shortClickPopup.ayahNumber}</span>
        </div>
      )}

      {/* Tafsir Modal Overlay */}
      {tafsirModalAyah && (
        <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-between p-4 z-50">
          <div className="w-full border-b border-gray-800 pb-1 flex items-center justify-between px-1 mt-2">
            <span className="text-[10px] font-bold text-amber-400 font-arabic">تفسير الآية {tafsirModalAyah.number}</span>
            <span className="text-[8px] text-gray-500">التفسير الميسر</span>
          </div>

          <div className="w-full flex-1 overflow-y-auto py-2 scrollbar-none text-right px-1">
            <p className="text-[11px] font-arabic leading-relaxed text-gray-200">
              {tafsirModalAyah.tafsir || "تفسير مبسط للآية الكريمة يحاكي كتاب التفسير الميسر المعتمد من مجمع الملك فهد لطباعة المصحف الشريف."}
            </p>
          </div>

          <button
            onClick={() => {
              setTafsirModalAyah(null);
              setHapticPulse("light");
            }}
            className="w-20 py-1.5 bg-amber-500 text-black rounded-full text-[9px] font-bold font-arabic hover:bg-amber-600 mb-1"
          >
            إغلاق
          </button>
        </div>
      )}
    </div>
  );
}
