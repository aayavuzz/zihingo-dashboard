import { turkeyDateStr } from "@/lib/time";

const MONTHS_TR = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

/** Doğum günü alanı serbest metin: "2013-12-25", "25.12.2013", "25/12/2013". */
export function parseBirthday(raw?: string | null): { day: number; month: number } | null {
  if (!raw?.trim()) return null;
  const s = raw.trim();

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (iso) return check(Number(iso[3]), Number(iso[2]));

  const tr = /^(\d{1,2})[.\/](\d{1,2})(?:[.\/](\d{2,4}))?$/.exec(s);
  if (tr) return check(Number(tr[1]), Number(tr[2]));

  return null;
}

function check(day: number, month: number) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month };
}

/**
 * Bugünden doğum gününe kaç gün kaldığı (0 = bugün). Yıl dikkate alınmaz,
 * yıl sonunu aşan tarihler için gelecek yıla sarar.
 */
export function daysUntilBirthday(raw?: string | null, todayISO = turkeyDateStr()): number | null {
  const b = parseBirthday(raw);
  if (!b) return null;

  const [ty, tm, td] = todayISO.split("-").map(Number);
  // 29 Şubat gibi tarihler Date tarafından kaydırılabildiği için gün farkını
  // UTC üzerinden, saat bileşeni olmadan hesaplıyoruz.
  const today = Date.UTC(ty, tm - 1, td);
  let next = Date.UTC(ty, b.month - 1, b.day);
  if (next < today) next = Date.UTC(ty + 1, b.month - 1, b.day);

  return Math.round((next - today) / 86400000);
}

export function birthdayLabel(raw?: string | null): string | null {
  const b = parseBirthday(raw);
  return b ? `${b.day} ${MONTHS_TR[b.month - 1]}` : null;
}

/** Kaç gün kala listede vurgulansın. */
export const BIRTHDAY_SOON_DAYS = 7;

export function birthdayNote(days: number): string {
  if (days === 0) return "bugün!";
  if (days === 1) return "yarın";
  return `${days} gün sonra`;
}
