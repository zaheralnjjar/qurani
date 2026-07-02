export interface CityPrayerTimes {
  cityName: string;
  cityNameAr: string;
  latitude: number;
  longitude: number;
  qiblaAngle: number; // Angle relative to True North (Mecca direction)
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export const SUPPORTED_CITIES: CityPrayerTimes[] = [
  {
    cityName: "Mecca",
    cityNameAr: "مكة المكرمة",
    latitude: 21.4225,
    longitude: 39.8262,
    qiblaAngle: 0, // Facing itself!
    fajr: "04:32",
    dhuhr: "12:24",
    asr: "15:42",
    maghrib: "19:08",
    isha: "20:38"
  },
  {
    cityName: "Medina",
    cityNameAr: "المدينة المنورة",
    latitude: 24.4672,
    longitude: 39.6112,
    qiblaAngle: 172,
    fajr: "04:29",
    dhuhr: "12:25",
    asr: "15:48",
    maghrib: "19:12",
    isha: "20:42"
  },
  {
    cityName: "Jerusalem",
    cityNameAr: "القدس الشريف",
    latitude: 31.7683,
    longitude: 35.2137,
    qiblaAngle: 143,
    fajr: "04:12",
    dhuhr: "12:42",
    asr: "16:21",
    maghrib: "19:51",
    isha: "21:21"
  },
  {
    cityName: "Cairo",
    cityNameAr: "القاهرة",
    latitude: 30.0444,
    longitude: 31.2357,
    qiblaAngle: 115,
    fajr: "04:18",
    dhuhr: "12:58",
    asr: "16:34",
    maghrib: "20:00",
    isha: "21:30"
  },
  {
    cityName: "Riyadh",
    cityNameAr: "الرياض",
    latitude: 24.7136,
    longitude: 46.6753,
    qiblaAngle: 236,
    fajr: "04:02",
    dhuhr: "11:58",
    asr: "15:20",
    maghrib: "18:44",
    isha: "20:14"
  },
  {
    cityName: "London",
    cityNameAr: "لندن",
    latitude: 51.5074,
    longitude: -0.1278,
    qiblaAngle: 119,
    fajr: "03:12",
    dhuhr: "13:08",
    asr: "17:18",
    maghrib: "21:21",
    isha: "22:51"
  },
  {
    cityName: "New York",
    cityNameAr: "نيويورك",
    latitude: 40.7128,
    longitude: -74.006,
    qiblaAngle: 58,
    fajr: "03:48",
    dhuhr: "12:59",
    asr: "16:54",
    maghrib: "20:31",
    isha: "22:01"
  }
];

export function getPrayerTimesForCity(cityName: string): CityPrayerTimes {
  const found = SUPPORTED_CITIES.find((c) => c.cityName === cityName);
  return found || SUPPORTED_CITIES[0];
}

// Format minutes count to readable MM:SS or HH:MM
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Calculate the remaining seconds until the next prayer
export function getNextPrayerTime(times: CityPrayerTimes): { prayerName: string; prayerNameAr: string; time: string; remainingSeconds: number } {
  const now = new Date();
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentSeconds = now.getSeconds();
  const totalCurrentSeconds = currentHours * 3600 + currentMinutes * 60 + currentSeconds;

  const prayers = [
    { name: "Fajr", nameAr: "الفجر", time: times.fajr },
    { name: "Dhuhr", nameAr: "الظهر", time: times.dhuhr },
    { name: "Asr", nameAr: "العصر", time: times.asr },
    { name: "Maghrib", nameAr: "المغرب", time: times.maghrib },
    { name: "Isha", nameAr: "العشاء", time: times.isha }
  ];

  for (const prayer of prayers) {
    const [h, m] = prayer.time.split(":").map(Number);
    const prayerSeconds = h * 3600 + m * 60;
    if (prayerSeconds > totalCurrentSeconds) {
      return {
        prayerName: prayer.name,
        prayerNameAr: prayer.nameAr,
        time: prayer.time,
        remainingSeconds: prayerSeconds - totalCurrentSeconds
      };
    }
  }

  // If no remaining prayer today, the next prayer is Fajr tomorrow
  const [fajrH, fajrM] = times.fajr.split(":").map(Number);
  const fajrSecondsTomorrow = (fajrH + 24) * 3600 + fajrM * 60;
  return {
    prayerName: "Fajr",
    prayerNameAr: "الفجر",
    time: times.fajr,
    remainingSeconds: fajrSecondsTomorrow - totalCurrentSeconds
  };
}
