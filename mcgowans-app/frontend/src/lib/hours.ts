// Opening-hours helpers shared by the contact page and the "open now" badge.
import { DAYS, type DayHours, type Week } from "./content";

type Hours = { week: Week; holidayNote?: string };
type Upcoming = { from?: string; week: Week; notice?: string };

/** Today's date in London as YYYY-MM-DD. */
export const londonToday = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: "Europe/London" });

/** Which week applies today: the upcoming one once its start date has arrived. */
export function currentWeek(hours: Hours, upcoming: Upcoming, today = londonToday()): { week: Week; pending: Upcoming | null } {
  const from = upcoming?.from?.trim();
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    if (today >= from) return { week: upcoming.week, pending: null };
    return { week: hours.week, pending: upcoming };
  }
  return { week: hours.week, pending: null };
}

const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h)) return hhmm;
  const ap = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${ap}`;
};
const label = (d: DayHours) => (d.closed || !d.open || !d.close ? "Closed" : `${fmt(d.open)} – ${fmt(d.close)}`);
const short = (i: number) => DAYS[i].slice(0, 3);

/** Group consecutive days with the same hours: [["Mon – Fri", "9:00 AM – 5:00 PM"], ["Saturday", "Closed"], …] */
export function hourRows(week: Week): [string, string][] {
  const rows: [string, string][] = [];
  let i = 0;
  while (i < 7) {
    let j = i;
    while (j + 1 < 7 && label(week[j + 1]) === label(week[i])) j++;
    rows.push([i === j ? DAYS[i] : `${short(i)} – ${short(j)}`, label(week[i])]);
    i = j + 1;
  }
  return rows;
}

/** Notice for an upcoming change, e.g. "From Friday 1 January 2027 we will be closed on Saturdays." */
export function upcomingNotice(current: Week, up: Upcoming): string {
  if (up.notice?.trim()) return up.notice.trim();
  const date = new Date(up.from + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(",", "");
  const closing = DAYS.filter((_, i) => !current[i]?.closed && up.week[i]?.closed);
  const changed = DAYS.filter((_, i) => label(current[i]) !== label(up.week[i]) && !closing.includes(DAYS[i]));
  const list = (xs: string[]) => xs.map((d) => d + "s").join(xs.length > 2 ? ", " : " and ").replace(/, ([^,]+)$/, " and $1");
  if (closing.length && !changed.length) return `From ${date} we will be closed on ${list(closing)}.`;
  if (closing.length || changed.length) return `Our opening hours change from ${date}.`;
  return "";
}

/** Is the office open right now (London time)? */
export function isOpenNow(week: Week, now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const wd = parts.find((p) => p.type === "weekday")!.value; // Mon…Sun
  const idx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(wd);
  const hm = `${parts.find((p) => p.type === "hour")!.value}:${parts.find((p) => p.type === "minute")!.value}`;
  const d = week[idx];
  return !!d && !d.closed && !!d.open && !!d.close && hm >= d.open && hm < d.close;
}
