export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: "Meccan" | "Medinan";
}

export interface Ayah {
  number: number;
  text: string;
  translation: string;
  tafsir?: string;
  audio?: string;
  juz: number;
  page: number;
}

export interface Bookmark {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  note?: string;
  createdAt: string;
}

export interface KhatmaPlan {
  id: string;
  title: string;
  durationDays: number;
  startDate: string;
  currentDay: number;
  completedAyahs: number; // Cumulative count
  totalAyahs: number; // 6236
  isActive: boolean;
}

export interface ReadingProgress {
  date: string; // YYYY-MM-DD
  ayahsCount: number;
  minutesCount: number;
}

export interface AppSettings {
  // Reading
  fontSize: number; // in pixels (14 to 32)
  fontFamily: string;
  textColor: string;
  lineSpacing: number; // multiplier (1.2 to 2.5)
  ayahNumberStyle: "arabic" | "hindi" | "latin";
  textPadding: "narrow" | "medium" | "wide";

  // Appearance
  theme: "amoled" | "dark" | "light" | "beige" | "forest" | "royal";
  zebraStripes: boolean;
  zebraColorOdd: string;
  zebraColorEven: string;
  zebraOpacity: number; // 0 to 100
  transitionsEnabled: boolean;

  // Notifications
  dhkrReminder: boolean;
  readingReminder: boolean;
  prayerAthan: boolean;
  hapticEnabled: boolean;

  // Audio
  defaultReciter: string;
  audioRepeatMode: "none" | "ayah" | "surah";
  playbackSpeed: number; // 0.5 to 2.0
  downloadWiFiOnly: boolean;

  // Prayer
  calculationMethod: string;
  juristicMethod: "standard" | "hanafi";
  manualCorrection: number; // minutes offset
}

export type WearOSScreen =
  | "home"
  | "surah-list"
  | "reader"
  | "bookmarks"
  | "search"
  | "adhkar"
  | "tasbih"
  | "prayer-times"
  | "qibla"
  | "khatma"
  | "stats"
  | "settings"
  | "settings-reading"
  | "settings-appearance"
  | "settings-notifications"
  | "settings-audio"
  | "settings-prayer"
  | "settings-data";
