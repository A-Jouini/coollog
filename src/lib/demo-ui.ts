import type { Role } from "./pilot";

export type Tone = "emerald" | "cyan" | "amber" | "indigo" | "violet" | "slate" | "rose";
export type StateTone = "success" | "warning" | "danger" | "neutral";

export const roleTones: Record<Role, Tone> = {
  grower: "emerald",
  store: "cyan",
  factory: "amber",
  carrier: "indigo",
  driver: "violet",
  admin: "slate",
};

export const kindTones: Record<string, Tone> = {
  lot: "emerald",
  room: "cyan",
  booking: "cyan",
  window: "amber",
  appointment: "amber",
  vehicle: "indigo",
  job: "indigo",
  quote: "violet",
  extension: "violet",
  case: "rose",
  bulletin: "slate",
};

export function stateTone(state: string): StateTone {
  if (["approved", "confirmed", "stored", "accepted", "completed", "delivered", "open"].includes(state)) {
    return "success";
  }
  if (
    ["rejected", "suspended", "cancelled", "declined", "overdue", "interrupted", "missing"].includes(state)
  ) {
    return "danger";
  }
  if (state === "closed") return "neutral";
  return "warning";
}

export function isDestructiveAction(action: string): boolean {
  return ["cancel", "decline", "reject", "suspend", "deny", "withdraw"].includes(action);
}

export function formatFriendlyDate(raw: string, locale: string): string {
  if (!raw) return "";
  try {
    const hasTime = raw.includes("T");
    const d = new Date(hasTime ? raw : raw + "T12:00:00");
    if (Number.isNaN(d.getTime())) return raw.replace("T", " ");
    if (hasTime) {
      return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    }
    return new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return raw.replace("T", " ");
  }
}

const uiCopy: Record<string, [string, string, string]> = {
  saving: ["Saving...", "Enregistrement...", "جاري الحفظ..."],
};

export const uiLabel = (locale: string) => (key: string) =>
  uiCopy[key]?.[locale === "ar" ? 2 : locale === "fr" ? 1 : 0] ?? key;
