import React, { useState } from "react";
import { 
  Smartphone, RefreshCw, Bookmark as BookmarkIcon, Award, 
  Calendar, Settings, Sparkles, Send, Volume2, Share2, 
  BookOpen, Trash2, Heart, ShieldAlert, Award as MedalIcon 
} from "lucide-react";
import { AppSettings, Bookmark, KhatmaPlan } from "../types";
import { SURAH_LIST, getAyahsForSurah } from "../data/quranData";

interface CompanionAppProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  bookmarks: Bookmark[];
  setBookmarks: React.Dispatch<React.SetStateAction<Bookmark[]>>;
  currentScreen: string;
  setCurrentScreen: (s: any) => void;
  selectedSurah: number | null;
  setSelectedSurah: (n: number | null) => void;
  totalAyahsRead: number;
  totalMinutesRead: number;
  readingStreak: number;
  khatmaPlan: KhatmaPlan;
  setKhatmaPlan: React.Dispatch<React.SetStateAction<KhatmaPlan>>;
  currentKhatmaProgress: number;
}

export default function CompanionApp({
  settings,
  setSettings,
  bookmarks,
  setBookmarks,
  currentScreen,
  setCurrentScreen,
  selectedSurah,
  setSelectedSurah,
  totalAyahsRead,
  totalMinutesRead,
  readingStreak,
  khatmaPlan,
  setKhatmaPlan,
  currentKhatmaProgress
}: CompanionAppProps) {
  // Tab Navigation inside Phone Companion App
  const [phoneTab, setPhoneTab] = useState<"dashboard" | "khatma" | "bookmarks" | "settings" | "ai-tafsir">("dashboard");

  // AI Chat states for Tafsir Assistant
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "أهلاً بك في مساعد التفسير الذكي لتطبيق قرآني. اختر أي آية أو اسألني عن معاني الكلمات والوجوه البلاغية وأسباب النزول." }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Simulated AI response list based on keywords for offline speed and perfect demonstration
  const getAiMockResponse = (input: string): string => {
    const text = input.toLowerCase();
    if (text.includes("فاتحة") || text.includes("الحمد")) {
      return "سورة الفاتحة هي أعظم سورة في القرآن الكريم، وتسمى أم الكتاب والسبع المثاني. تشتمل على مجمل معاني العقيدة والعبادة والتوكل والرجاء والدعاء بالهداية للصراط المستقيم.";
    }
    if (text.includes("ملك") || text.includes("الملك")) {
      return "سورة الملك (تبارك) هي المانعة والمنجية من عذاب القبر لمن قرأها وداوم عليها وتدبر آياتها. تتحدث عن كمال الخلق الإلهي والقدرة في تزيين السماء بالمصابيح.";
    }
    if (text.includes("إخلاص") || text.includes("الاخلاص")) {
      return "سورة الإخلاص تعدل ثلث القرآن لأنها تتمحور حول توحيد الذات الإلهية ونفي الشبيه والولد والزوجة عن رب السماوات والأرض (الصمد الذي لم يلد ولم يولد).";
    }
    if (text.includes("حفظ") || text.includes("مخطط")) {
      return "خطة مقترحة للحفظ والتثبيت: ابدأ بحفظ 5 آيات يومياً بعد صلاة الفجر، واقرأ بها في النوافل والسنن لترسيخها، مع المراجعة الأسبوعية بمساعدة ميزة الختمة والتقويم في تطبيق قرآني.";
    }
    return "سؤال رائع! آيات القرآن تفيض بالإعجاز العلمي والبلاغي والتشريعي. التفكر والتدبر في الآية والعمل بمقتضاها هو الغاية الأسمى لتلاوة كتاب الله الشريف. هل ترغب في تبيان سبب نزول آية معينة أو توضيح مفردة غريبة؟";
  };

  // Chat message submission
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setIsAiLoading(true);

    // Simulate AI thinking and outputting response
    setTimeout(() => {
      const responseText = getAiMockResponse(userMsg);
      setChatMessages(prev => [...prev, { sender: "ai", text: responseText }]);
      setIsAiLoading(false);
    }, 1200);
  };

  // Adjust khatma settings
  const handleUpdateKhatmaDays = (days: number) => {
    setKhatmaPlan(prev => ({
      ...prev,
      durationDays: days,
      title: `خطة ختمة ${days} يوماً`
    }));
  };

  return (
    <div className="w-full max-w-sm h-[640px] rounded-[40px] bg-[#F9F7F2] border-[8px] border-[#E5E1D8] shadow-xl overflow-hidden flex flex-col justify-between text-[#2D2D2D] relative font-serif">
      
      {/* Phone Screen Notch and Top Bar */}
      <div className="bg-[#FAF8F5] h-6 flex justify-between items-center px-6 relative z-10 text-[10px] text-[#2D2D2D]/60 font-mono">
        <span>17:35</span>
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-20 h-3.5 bg-[#E5E1D8] rounded-b-xl flex justify-center items-center">
          <div className="w-12 h-1 bg-[#F9F7F2] rounded-full"></div>
        </div>
        <div className="flex gap-1 items-center">
          <span>5G</span>
          <div className="w-4 h-2 bg-[#E5E1D8] rounded-xs"></div>
        </div>
      </div>

      {/* Synced State Indicator */}
      <div className="bg-[#7C6A46]/5 border-b border-[#E5E1D8] px-4 py-1.5 flex justify-between items-center text-[10px] text-[#7C6A46] font-medium">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7C6A46] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7C6A46]"></span>
          </span>
          <span>متصل بـ Samsung Galaxy Watch 8 Classic</span>
        </div>
        <div className="flex gap-1 items-center opacity-80">
          <RefreshCw size={9} className="animate-spin text-[#7C6A46]" />
          <span>مُزامن تلقائياً</span>
        </div>
      </div>

      {/* Main Companion Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        
        {phoneTab === "dashboard" && (
          <div className="space-y-4">
            {/* Header and Brand */}
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold font-arabic text-[#7C6A46]">تطبيق "قرآني" المرافق</h1>
                <p className="text-[10px] text-[#2D2D2D]/60">إدارة ومزامنة شاشة ساعتك الذكية بالكامل</p>
              </div>
              <Smartphone className="text-[#7C6A46] opacity-40" size={32} />
            </div>

            {/* Quick Metrics Cards (Bento style) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-[#E5E1D8] p-3 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-[#2D2D2D]/60">الآيات المتلوة</span>
                <span className="text-2xl font-black font-mono text-[#7C6A46] mt-1">{totalAyahsRead}</span>
                <span className="text-[8px] text-[#2D2D2D]/50 mt-0.5">منذ بدء الاستخدام</span>
              </div>

              <div className="bg-white border border-[#E5E1D8] p-3 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-[#2D2D2D]/60">المداومة والنشاط</span>
                <span className="text-2xl font-black font-mono text-[#7C6A46] mt-1">{readingStreak} أيام</span>
                <span className="text-[8px] text-[#2D2D2D]/50 mt-0.5">أيام متتالية متصلة</span>
              </div>
            </div>

            {/* Khatma Progress Phone Complication representation */}
            <div className="bg-white border border-[#E5E1D8] p-4 rounded-3xl space-y-2.5 shadow-sm">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#2D2D2D]/80">معدل تقدم ختمة القرآن</span>
                <span className="text-xs font-mono text-[#7C6A46] font-bold">{Math.round(currentKhatmaProgress)}%</span>
              </div>
              <div className="w-full h-2 bg-[#E5E1D8]/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#7C6A46] rounded-full transition-all duration-1000"
                  style={{ width: `${currentKhatmaProgress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[9px] text-[#2D2D2D]/60">
                <span>{khatmaPlan.completedAyahs} آيات مكتملة</span>
                <span>هدف {khatmaPlan.durationDays} يوم</span>
              </div>
            </div>

            {/* Reading Streak Medals */}
            <div className="bg-[#FAF8F5] border border-[#E5E1D8] p-3.5 rounded-3xl">
              <span className="text-[11px] font-bold text-[#2D2D2D]/80 block mb-2 font-arabic">🎖️ أوسمة وإنجازات التلاوة</span>
              <div className="flex gap-3">
                <div className={`p-2 rounded-xl flex items-center gap-2 ${readingStreak >= 1 ? "bg-[#7C6A46]/10 text-[#7C6A46]" : "bg-white border border-[#E5E1D8] text-[#2D2D2D]/40"}`}>
                  <MedalIcon size={16} />
                  <div className="text-right">
                    <div className="text-[9px] font-bold">وسام المداومة</div>
                    <div className="text-[7px]">تلاوة ليوم واحد</div>
                  </div>
                </div>

                <div className={`p-2 rounded-xl flex items-center gap-2 ${readingStreak >= 5 ? "bg-[#7C6A46]/20 text-[#7C6A46] animate-pulse" : "bg-white border border-[#E5E1D8] text-[#2D2D2D]/40"}`}>
                  <Award size={16} />
                  <div className="text-right">
                    <div className="text-[9px] font-bold">المداوم الفضي</div>
                    <div className="text-[7px]">5 أيام متصلة</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Watch Sync Controls */}
            <div className="bg-white border border-[#E5E1D8] p-3 rounded-2xl flex items-center justify-between text-right shadow-sm">
              <button 
                onClick={() => {
                  setSelectedSurah(1); // Force Open Al-Fatiha on watch
                  setCurrentScreen("reader");
                  alert("تم إرسال أمر فتح سورة الفاتحة على ساعتك بنجاح! 📖");
                }}
                className="px-3 py-1 bg-[#2D2D2D] text-white text-xs font-bold font-arabic rounded-lg hover:bg-[#1A1A1A] transition-all"
              >
                افتح على الساعة
              </button>
              <div className="text-right">
                <div className="text-[11px] font-bold text-[#2D2D2D]/85">تحكم فوري بالساعة</div>
                <div className="text-[8px] text-[#2D2D2D]/60 mt-0.5">افتح السورة المحددة فورياً على معصمك</div>
              </div>
            </div>
          </div>
        )}

        {phoneTab === "khatma" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-arabic text-[#7C6A46]">مخطط ختم القرآن الكريم</h2>
            <p className="text-xs text-[#2D2D2D]/70 leading-relaxed">قم بتعيين عدد الأيام المستهدفة لختم المصحف وتتبع الورد اليومي ليقوم التطبيق بمزامنة تقدمك تلقائياً مع واجهة ساعتك.</p>

            {/* Plan Targets Selectors */}
            <div className="bg-white border border-[#E5E1D8] p-4 rounded-3xl space-y-3 shadow-sm">
              <span className="text-xs font-bold text-[#2D2D2D]/80 block">اختر فترة الختمة المستهدفة</span>
              <div className="grid grid-cols-4 gap-2">
                {[7, 15, 30, 60].map((days) => (
                  <button
                    key={days}
                    onClick={() => handleUpdateKhatmaDays(days)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold transition-all ${khatmaPlan.durationDays === days ? "bg-[#7C6A46] text-white" : "bg-[#FAF8F5] text-[#2D2D2D] hover:bg-[#F0EEE6] border border-[#E5E1D8]"}`}
                  >
                    {days} يوم
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Target Portions estimation */}
            <div className="bg-[#FAF8F5] border border-[#E5E1D8] p-4 rounded-3xl space-y-2">
              <span className="text-xs font-bold text-[#7C6A46] font-arabic block">الورد اليومي المقترح</span>
              <p className="text-[11px] text-[#2D2D2D]/70 leading-relaxed">
                لإتمام الختمة في {khatmaPlan.durationDays} يوماً، يجب عليك قراءة ما يقارب:
              </p>
              <div className="flex gap-2.5 mt-1.5">
                <div className="flex-1 bg-white border border-[#E5E1D8] p-2 rounded-xl text-center shadow-xs">
                  <span className="text-[14px] font-black font-mono text-[#7C6A46]">{(6236 / khatmaPlan.durationDays).toFixed(0)}</span>
                  <span className="text-[8px] text-[#2D2D2D]/50 block mt-0.5">آية / يوم</span>
                </div>
                <div className="flex-1 bg-white border border-[#E5E1D8] p-2 rounded-xl text-center shadow-xs">
                  <span className="text-[14px] font-black font-mono text-[#7C6A46]">{(604 / khatmaPlan.durationDays).toFixed(1)}</span>
                  <span className="text-[8px] text-[#2D2D2D]/50 block mt-0.5">صفحة / يوم</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {phoneTab === "bookmarks" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-arabic text-[#7C6A46]">إدارة العلامات المرجعية</h2>
            <p className="text-xs text-[#2D2D2D]/70">تعديل الملاحظات وحذف العلامات المرجعية المزامنة مع ساعتك.</p>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {bookmarks.length === 0 ? (
                <div className="text-center py-16 text-[#2D2D2D]/40">
                  <BookmarkIcon size={32} className="opacity-30 mx-auto mb-2" />
                  <span className="text-xs font-arabic">لا توجد علامات مرجعية متصلة حالياً.</span>
                </div>
              ) : (
                bookmarks.map((b) => (
                  <div key={b.id} className="bg-white p-3 rounded-2xl border border-[#E5E1D8] flex flex-col gap-2 shadow-sm">
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => setBookmarks(prev => prev.filter(item => item.id !== b.id))}
                        className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-600 active:scale-95 transition-all"
                        title="حذف"
                      >
                        <Trash2 size={13} />
                      </button>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#7C6A46] font-arabic">سورة {b.surahName} (آية {b.ayahNumber})</span>
                        <span className="text-[8px] text-[#2D2D2D]/50 block font-mono mt-0.5">حُفظ بتاريخ: {b.createdAt}</span>
                      </div>
                    </div>
                    {/* Note Editor */}
                    <input 
                      type="text"
                      value={b.note || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBookmarks(prev => prev.map(item => item.id === b.id ? { ...item, note: val } : item));
                      }}
                      placeholder="أضف ملاحظة أو تذكير للحفظ..."
                      className="w-full py-1.5 px-3 rounded-lg bg-[#FAF8F5] border border-[#E5E1D8] text-[10px] text-right text-[#7C6A46] focus:outline-none focus:border-[#7C6A46]/50"
                      dir="rtl"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {phoneTab === "settings" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-arabic text-[#7C6A46]">إعدادات المزامنة الفورية</h2>
            <p className="text-xs text-[#2D2D2D]/70">تغيير الألوان والخطوط وخيارات تلاوة ساعة اليد مباشرة من الهاتف.</p>

            <div className="space-y-3">
              {/* Theme Selector */}
              <div className="bg-white border border-[#E5E1D8] p-3.5 rounded-2xl space-y-2 text-right shadow-sm">
                <span className="text-xs font-bold text-[#2D2D2D]/80">مظهر الساعة الافتراضي</span>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {[
                    { val: "amoled", label: "أموليد أسود عالي التوفير" },
                    { val: "dark", label: "داكن رمادي حديث" },
                    { val: "beige", label: "مصحف ورقي كلاسيكي" },
                    { val: "forest", label: "أخضر قرآني هادئ" }
                  ].map((th) => (
                    <button
                      key={th.val}
                      onClick={() => setSettings(prev => ({ ...prev, theme: th.val as any }))}
                      className={`p-2 rounded-xl text-[10px] font-arabic transition-all border ${settings.theme === th.val ? "bg-[#7C6A46] text-white font-bold border-transparent" : "bg-[#FAF8F5] border-[#E5E1D8] text-[#2D2D2D]/80 hover:bg-[#F0EEE6]"}`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font selection */}
              <div className="bg-white border border-[#E5E1D8] p-3.5 rounded-2xl space-y-2 text-right shadow-sm">
                <span className="text-xs font-bold text-[#2D2D2D]/80">نوع الخط العربي لساعة اليد</span>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => setSettings(prev => ({ ...prev, fontFamily: e.target.value }))}
                  className="w-full py-2 px-3 bg-[#FAF8F5] rounded-xl border border-[#E5E1D8] text-xs font-arabic text-[#7C6A46] focus:outline-none focus:border-[#7C6A46]/40"
                >
                  <option value="uthmanic">خط المصحف العثماني (حفص)</option>
                  <option value="serif">خط النسخ الكلاسيكي</option>
                  <option value="monospace">خط شهرزاد الجديد</option>
                </select>
              </div>

              {/* Default Reciter */}
              <div className="bg-white border border-[#E5E1D8] p-3.5 rounded-2xl space-y-2 text-right shadow-sm">
                <span className="text-xs font-bold text-[#2D2D2D]/80">القارئ والمنشد الافتراضي بالساعة</span>
                <select
                  value={settings.defaultReciter}
                  onChange={(e) => setSettings(prev => ({ ...prev, defaultReciter: e.target.value }))}
                  className="w-full py-2 px-3 bg-[#FAF8F5] rounded-xl border border-[#E5E1D8] text-xs font-arabic text-[#7C6A46] focus:outline-none focus:border-[#7C6A46]/40"
                >
                  <option value="afasy">القارئ مشاري بن راشد العفاسي</option>
                  <option value="minshawi">الشيخ محمد صديق المنشاوي</option>
                  <option value="husary">الشيخ محمود خليل الحصري</option>
                  <option value="basit">الشيخ عبد الباسط عبد الصمد</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {phoneTab === "ai-tafsir" && (
          <div className="w-full h-full flex flex-col justify-between space-y-3">
            <div className="flex items-center gap-1.5 border-b border-[#E5E1D8] pb-2">
              <Sparkles size={16} className="text-[#7C6A46]" />
              <h2 className="text-sm font-bold font-arabic text-[#7C6A46] leading-none">مساعد التفسير والتدبر الذكي (AI)</h2>
            </div>

            {/* Chat Messages area */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-80 flex flex-col">
              {chatMessages.map((msg, idx) => (
                <div 
                  key={idx}
                  className={`p-2.5 rounded-2xl max-w-[85%] text-xs leading-relaxed text-right ${msg.sender === "ai" ? "bg-[#FAF8F5] text-[#2D2D2D] border border-[#E5E1D8] self-start" : "bg-[#7C6A46] text-white font-medium self-end"}`}
                  dir="rtl"
                >
                  {msg.text}
                </div>
              ))}
              {isAiLoading && (
                <div className="bg-[#FAF8F5] border border-[#E5E1D8]/50 p-2.5 rounded-2xl max-w-[85%] text-xs text-[#7C6A46] animate-pulse self-start font-bold">
                  جاري تدبر الآية وتوليد التفسير...
                </div>
              )}
            </div>

            {/* Chat Input form */}
            <div className="flex gap-2 items-center">
              <button
                onClick={handleSendChatMessage}
                disabled={isAiLoading || !chatInput.trim()}
                className="p-2 bg-[#7C6A46] hover:bg-[#7C6A46]/90 disabled:opacity-50 text-white rounded-xl transition-all active:scale-95 shadow-sm"
              >
                <Send size={14} />
              </button>
              <input 
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                placeholder="اسأل عن إعجاز آية، أو تفسير البسملة..."
                className="flex-1 py-1.5 px-3 rounded-xl bg-white border border-[#E5E1D8] text-xs text-right text-[#2D2D2D] focus:outline-none focus:border-[#7C6A46]/50 shadow-xs"
                dir="rtl"
              />
            </div>
          </div>
        )}

      </div>

      {/* Phone Bottom Navigation Bar */}
      <div className="bg-[#F9F7F2] border-t border-[#E5E1D8] h-14 grid grid-cols-5 py-1 text-center relative z-10">
        <button 
          onClick={() => setPhoneTab("dashboard")}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${phoneTab === "dashboard" ? "text-[#7C6A46]" : "text-[#2D2D2D]/50 hover:text-[#2D2D2D]"}`}
        >
          <Smartphone size={15} />
          <span className="text-[8px] font-bold font-arabic">لوحة الساعة</span>
        </button>

        <button 
          onClick={() => setPhoneTab("khatma")}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${phoneTab === "khatma" ? "text-[#7C6A46]" : "text-[#2D2D2D]/50 hover:text-[#2D2D2D]"}`}
        >
          <Calendar size={15} />
          <span className="text-[8px] font-bold font-arabic">الختمة</span>
        </button>

        <button 
          onClick={() => setPhoneTab("bookmarks")}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${phoneTab === "bookmarks" ? "text-[#7C6A46]" : "text-[#2D2D2D]/50 hover:text-[#2D2D2D]"}`}
        >
          <BookmarkIcon size={15} />
          <span className="text-[8px] font-bold font-arabic">العلامات</span>
        </button>

        <button 
          onClick={() => setPhoneTab("ai-tafsir")}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${phoneTab === "ai-tafsir" ? "text-[#7C6A46] animate-pulse" : "text-[#2D2D2D]/50 hover:text-[#2D2D2D]"}`}
        >
          <Sparkles size={15} className={phoneTab === "ai-tafsir" ? "text-[#7C6A46]" : "text-[#2D2D2D]/50"} />
          <span className="text-[8px] font-bold font-arabic">ذكاء وتفسير</span>
        </button>

        <button 
          onClick={() => setPhoneTab("settings")}
          className={`flex flex-col items-center justify-center gap-1 transition-all ${phoneTab === "settings" ? "text-[#7C6A46]" : "text-[#2D2D2D]/50 hover:text-[#2D2D2D]"}`}
        >
          <Settings size={15} />
          <span className="text-[8px] font-bold font-arabic">الإعدادات</span>
        </button>
      </div>

    </div>
  );
}
