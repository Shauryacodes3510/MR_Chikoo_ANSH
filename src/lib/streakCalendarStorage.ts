import { 
  format, 
  subDays, 
  addDays,
  startOfWeek,
  isToday, 
  parseISO, 
  isValid, 
  startOfDay,
  eachDayOfInterval,
  isAfter
} from 'date-fns';

export interface DayActivityRecord {
  date: Date;
  dateKey: string;      // YYYY-MM-DD
  dayLabel: string;     // Mon, Tue, etc.
  dayInitial: string;   // M, T, W, etc.
  dayNumber: string;    // 1..31
  formattedDate: string;// e.g. "Wednesday, Oct 21"
  isActive: boolean;
  isToday: boolean;
  isFuture: boolean;
  lessonsCompleted: number;
  cookiesEarned: number;
  source: 'cookie' | 'localStorage' | 'streak_sync' | 'none';
}

const COOKIE_KEY_ACTIVE_DAYS = 'chikoo_active_days';
const COOKIE_KEY_LAST_ACTIVE = 'chikoo_last_active_date';
export const COOKIE_KEY_LAST_STREAK_DATE = 'chikoo_last_streak_date';
const COOKIE_KEY_STREAK = 'chikoo_user_streak';

/**
 * Synchronize verified Supabase streak data to cookies and LocalStorage
 */
export function syncVerifiedStreakData(
  sessionUser: string | undefined,
  streak: number,
  bestStreak: number,
  lastStreakDate?: string | null
): void {
  const cleanEmail = (sessionUser || '').toLowerCase().trim();

  try {
    // 1. Sync cookies
    setCookie(COOKIE_KEY_STREAK, String(streak), 30);
    if (lastStreakDate) {
      setCookie(COOKIE_KEY_LAST_STREAK_DATE, String(lastStreakDate), 30);
      setCookie(COOKIE_KEY_LAST_ACTIVE, String(lastStreakDate), 30);
    }

    // 2. Sync LocalStorage active days record ONLY for this user's email
    if (lastStreakDate && cleanEmail && typeof localStorage !== 'undefined') {
      let dateKey = lastStreakDate;
      if (lastStreakDate.includes('T')) {
        const parsed = parseISO(lastStreakDate);
        if (isValid(parsed)) dateKey = format(parsed, 'yyyy-MM-dd');
      }

      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        const storageKey = `CHIKOO_ACTIVE_DAYS_${cleanEmail}`;
        let storedList: Array<{ date: string; lessons: number; cookies: number }> = [];
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) storedList = parsed;
          } catch (_) {}
        }
        const existingEntry = storedList.find(item => item.date === dateKey);
        if (!existingEntry) {
          storedList.push({ date: dateKey, lessons: 1, cookies: 15 });
          localStorage.setItem(storageKey, JSON.stringify(storedList));
        }
      }
    }
  } catch (err) {
    console.warn('[StreakCalendar] Error syncing verified streak data:', err);
  }
}

/**
 * Safe cookie getter
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const nameEQ = encodeURIComponent(name) + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) {
        return decodeURIComponent(c.substring(nameEQ.length, c.length));
      }
    }
  } catch (err) {
    console.warn('[StreakCalendar] Error reading cookie:', err);
  }
  return null;
}

/**
 * Safe cookie setter with 30-day persistence
 */
export function setCookie(name: string, value: string, days = 30): void {
  if (typeof document === 'undefined') return;
  try {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `; expires=${date.toUTCString()}`;
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}${expires}; path=/; SameSite=Lax`;
  } catch (err) {
    console.warn('[StreakCalendar] Error writing cookie:', err);
  }
}

/**
 * Retrieve active date records strictly scoped to the signed-in user so
 * un-scoped cookies or other accounts in the same browser never leak stats.
 */
export function getStoredActiveDates(sessionUser?: string): Map<string, { lessons: number; cookies: number; source: 'cookie' | 'localStorage' }> {
  const activeMap = new Map<string, { lessons: number; cookies: number; source: 'cookie' | 'localStorage' }>();
  const cleanEmail = (sessionUser || '').toLowerCase().trim();
  const hasUserEmail = Boolean(cleanEmail && cleanEmail !== 'guest');

  // Only read un-scoped cookies for anonymous/guest browsing
  if (!hasUserEmail) {
    try {
      const rawCookie = getCookie(COOKIE_KEY_ACTIVE_DAYS);
      if (rawCookie) {
        let parsed: any;
        try {
          parsed = JSON.parse(rawCookie);
        } catch {
          parsed = rawCookie.split(',').map(s => s.trim());
        }
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)) {
              activeMap.set(item, { lessons: 1, cookies: 15, source: 'cookie' });
            } else if (item && typeof item === 'object' && item.date) {
              activeMap.set(item.date, {
                lessons: item.lessons || 1,
                cookies: item.cookies || 15,
                source: 'cookie'
              });
            }
          });
        }
      }
    } catch (err) {
      console.warn('[StreakCalendar] Error parsing active days from cookies:', err);
    }
  }

  // Read email-scoped active days from LocalStorage
  if (typeof localStorage !== 'undefined') {
    try {
      const storageKeys = hasUserEmail
        ? [`CHIKOO_ACTIVE_DAYS_${cleanEmail}`, `chikoo_active_days_${cleanEmail}`]
        : ['CHIKOO_ACTIVE_DAYS', 'chikoo_active_days'];

      for (const key of storageKeys) {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach(item => {
                const dateKey = typeof item === 'string' ? item : item?.date;
                if (dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
                  const existing = activeMap.get(dateKey);
                  activeMap.set(dateKey, {
                    lessons: Math.max(existing?.lessons || 0, Number(item?.lessons) || 1),
                    cookies: Math.max(existing?.cookies || 0, Number(item?.cookies) || 15),
                    source: 'localStorage'
                  });
                }
              });
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      console.warn('[StreakCalendar] Error parsing active days from localStorage:', err);
    }
  }

  return activeMap;
}

/**
 * Record an activity date into email-scoped LocalStorage (and cookies only when unauthenticated).
 */
export function recordActiveDayInStorageAndCookies(
  date: Date = new Date(),
  sessionUser?: string,
  cookiesEarned: number = 20
): void {
  const dateKey = format(date, 'yyyy-MM-dd');
  const cleanEmail = (sessionUser || '').toLowerCase().trim();
  const hasUserEmail = Boolean(cleanEmail && cleanEmail !== 'guest');

  // 1. Update Cookie only when unauthenticated to avoid cross-account bleed
  if (!hasUserEmail) {
    try {
      let currentCookiesDays: string[] = [];
      const raw = getCookie(COOKIE_KEY_ACTIVE_DAYS);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) currentCookiesDays = parsed;
        } catch {
          currentCookiesDays = raw.split(',').map(s => s.trim());
        }
      }
      if (!currentCookiesDays.includes(dateKey)) {
        currentCookiesDays.push(dateKey);
        if (currentCookiesDays.length > 30) currentCookiesDays = currentCookiesDays.slice(-30);
        setCookie(COOKIE_KEY_ACTIVE_DAYS, JSON.stringify(currentCookiesDays), 30);
      }
      setCookie(COOKIE_KEY_LAST_ACTIVE, dateKey, 30);
    } catch (e) {
      console.warn('[StreakCalendar] Failed to record active day to cookie:', e);
    }
  }

  // 2. Update email-scoped LocalStorage
  if (typeof localStorage !== 'undefined') {
    try {
      const storageKey = hasUserEmail ? `CHIKOO_ACTIVE_DAYS_${cleanEmail}` : 'chikoo_active_days';
      let storedList: Array<{ date: string; lessons: number; cookies: number }> = [];
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) storedList = parsed;
        } catch {
          // ignore
        }
      }
      const existingEntry = storedList.find(item => item.date === dateKey);
      if (existingEntry) {
        existingEntry.lessons += 1;
        existingEntry.cookies += cookiesEarned;
      } else {
        storedList.push({ date: dateKey, lessons: 1, cookies: cookiesEarned });
      }
      localStorage.setItem(storageKey, JSON.stringify(storedList));
    } catch (e) {
      console.warn('[StreakCalendar] Failed to record active day to localStorage:', e);
    }
  }
}

/**
 * Computes 7-day circular streak calendar records using date-fns
 * Ending with today (rolling 7-day window)
 */
export function getSevenDayCircularCalendar(
  sessionUser?: string,
  effectiveStreak: number = 0
): DayActivityRecord[] {
  const today = startOfDay(new Date());
  const activeMap = getStoredActiveDates(sessionUser);

  // If user has an active streak, ensure past (effectiveStreak) consecutive days leading up to today
  // are reflected and synchronized in the active days map and persisted
  if (effectiveStreak > 0) {
    for (let i = 0; i < effectiveStreak && i < 7; i++) {
      const streakDate = subDays(today, i);
      const streakKey = format(streakDate, 'yyyy-MM-dd');
      if (!activeMap.has(streakKey)) {
        activeMap.set(streakKey, {
          lessons: 1,
          cookies: 15,
          source: 'cookie'
        });
      }
    }
    // Also save to cookie for next visit
    try {
      setCookie(COOKIE_KEY_STREAK, String(effectiveStreak), 30);
    } catch {
      // ignore
    }
  }

  // Generate 7 days ending today (from subDays(today, 6) to today)
  const startDate = subDays(today, 6);
  const daysInterval = eachDayOfInterval({ start: startDate, end: today });

  const result: DayActivityRecord[] = daysInterval.map((currentDate) => {
    const dateKey = format(currentDate, 'yyyy-MM-dd');
    const isCurrentDay = isToday(currentDate);
    const isFutureDay = isAfter(currentDate, today);
    const storedData = activeMap.get(dateKey);
    const isActive = !!storedData;

    return {
      date: currentDate,
      dateKey,
      dayLabel: format(currentDate, 'EEE'),         // e.g. "Wed"
      dayInitial: format(currentDate, 'EEEEE'),     // e.g. "W"
      dayNumber: format(currentDate, 'd'),          // e.g. "21"
      formattedDate: format(currentDate, 'EEEE, MMM d'), // e.g. "Wednesday, Oct 21"
      isActive,
      isToday: isCurrentDay,
      isFuture: isFutureDay,
      lessonsCompleted: storedData ? storedData.lessons : (isActive ? 1 : 0),
      cookiesEarned: storedData ? storedData.cookies : (isActive ? 15 : 0),
      source: storedData ? storedData.source : (isActive ? 'streak_sync' : 'none')
    };
  });

  return result;
}

export interface HeatmapDay extends DayActivityRecord {
  intensity: 0 | 1 | 2 | 3;
}

/**
 * Computes a multi-day activity heatmap ending today, reusing stored active-day
 * sources and backfilling the active streak across the requested window.
 */
export function getHeatmapCalendar(
  sessionUser: string | undefined,
  currentStreak: number,
  daysCount = 28
): HeatmapDay[] {
  const safeDaysCount = Math.max(1, Math.floor(daysCount));
  const today = startOfDay(new Date());
  const activeMap = getStoredActiveDates(sessionUser);
  const streakBackfillKeys = new Set<string>();

  if (currentStreak > 0) {
    for (let i = 0; i < currentStreak && i < safeDaysCount; i++) {
      const streakDate = subDays(today, i);
      const streakKey = format(streakDate, 'yyyy-MM-dd');
      if (!activeMap.has(streakKey)) {
        streakBackfillKeys.add(streakKey);
      }
    }
  }

  const startDate = subDays(today, safeDaysCount - 1);
  const daysInterval = eachDayOfInterval({ start: startDate, end: today });

  return daysInterval.map((currentDate) => {
    const dateKey = format(currentDate, 'yyyy-MM-dd');
    const storedData = activeMap.get(dateKey);
    const isStreakBackfilled = streakBackfillKeys.has(dateKey);
    const isActive = !!storedData || isStreakBackfilled;
    const lessonsCompleted = storedData ? storedData.lessons : (isActive ? 1 : 0);
    const intensity: 0 | 1 | 2 | 3 =
      lessonsCompleted <= 0
        ? 0
        : lessonsCompleted === 1
          ? 1
          : lessonsCompleted === 2
            ? 2
            : 3;

    return {
      date: currentDate,
      dateKey,
      dayLabel: format(currentDate, 'EEE'),
      dayInitial: format(currentDate, 'EEEEE'),
      dayNumber: format(currentDate, 'd'),
      formattedDate: format(currentDate, 'EEEE, MMM d'),
      isActive,
      isToday: isToday(currentDate),
      isFuture: isAfter(currentDate, today),
      lessonsCompleted,
      cookiesEarned: storedData ? storedData.cookies : (isActive ? 15 : 0),
      source: storedData ? storedData.source : (isActive ? 'streak_sync' : 'none'),
      intensity
    };
  });
}

/**
 * Computes the current Monday–Sunday week calendar for the Streak card.
 */
export function getThisWeekCalendar(
  sessionUser: string | undefined,
  currentStreak: number
): HeatmapDay[] {
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);
  const activeMap = getStoredActiveDates(sessionUser);
  const streakBackfillKeys = new Set<string>();

  if (currentStreak > 0) {
    for (let i = 0; i < currentStreak && i < 7; i++) {
      const streakDate = subDays(today, i);
      const streakKey = format(streakDate, 'yyyy-MM-dd');
      if (!activeMap.has(streakKey)) {
        streakBackfillKeys.add(streakKey);
      }
    }
  }

  return eachDayOfInterval({ start: weekStart, end: weekEnd }).map((currentDate) => {
    const dateKey = format(currentDate, 'yyyy-MM-dd');
    const isFutureDay = isAfter(currentDate, today);
    const storedData = !isFutureDay ? activeMap.get(dateKey) : undefined;
    const isStreakBackfilled = !isFutureDay && streakBackfillKeys.has(dateKey);
    const isActive = !!storedData || isStreakBackfilled;
    const lessonsCompleted = storedData ? storedData.lessons : (isActive ? 1 : 0);
    const intensity: 0 | 1 | 2 | 3 =
      lessonsCompleted <= 0
        ? 0
        : lessonsCompleted === 1
          ? 1
          : lessonsCompleted === 2
            ? 2
            : 3;

    return {
      date: currentDate,
      dateKey,
      dayLabel: format(currentDate, 'EEE'),
      dayInitial: format(currentDate, 'EEEEE'),
      dayNumber: format(currentDate, 'd'),
      formattedDate: format(currentDate, 'EEEE, MMM d'),
      isActive,
      isToday: isToday(currentDate),
      isFuture: isFutureDay,
      lessonsCompleted,
      cookiesEarned: storedData ? storedData.cookies : (isActive ? 15 : 0),
      source: storedData ? storedData.source : (isActive ? 'streak_sync' : 'none'),
      intensity
    };
  });
}

export interface WeeklyActivitySummary {
  lessonsThisWeek: number;
  activeDaysThisWeek: number;
  isSundayInIST: boolean;
}

/**
 * Summarizes the current Monday–Sunday week activity and whether today is Sunday in IST.
 */
export function getWeeklyActivitySummary(
  sessionUser: string | undefined,
  currentStreak: number
): WeeklyActivitySummary {
  const days = getThisWeekCalendar(sessionUser, currentStreak);
  let lessonsThisWeek = 0;
  let activeDaysThisWeek = 0;

  for (const day of days) {
    if (!day.isFuture && (day.isActive || day.lessonsCompleted > 0)) {
      activeDaysThisWeek += 1;
    }
    if (!day.isFuture) {
      lessonsThisWeek += day.lessonsCompleted;
    }
  }

  const isSundayInIST =
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short'
    }).format(new Date()) === 'Sun';

  return {
    lessonsThisWeek,
    activeDaysThisWeek,
    isSundayInIST
  };
}
