export type GiftStatus = "active" | "paused" | "cancelled";

export type StoredGift = {
  id: string;
  campaignSlug: string;
  email: string;
  giftAmount: number;
  currency: string;
  coverFees: boolean;
  status: GiftStatus;
  createdAt: string;
  last4: string;
};

export type GiftDraft = {
  campaignSlug: string;
  amount: number;
  currency: string;
  monthly: boolean;
  coverFees: boolean;
  step: number;
};

const GIFTS_KEY = "givora-monthly-gifts";
const DRAFT_KEY = "givora-gift-draft";
const CURRENCY_KEY = "givora-currency";
const GIFTS_EVENT = "givora-gifts-change";
const EMPTY_GIFTS: StoredGift[] = [];
let giftsCache: StoredGift[] = EMPTY_GIFTS;

function isStoredGift(value: unknown): value is StoredGift {
  if (!value || typeof value !== "object") return false;
  const gift = value as Partial<StoredGift>;
  return (
    typeof gift.id === "string" &&
    typeof gift.campaignSlug === "string" &&
    typeof gift.email === "string" &&
    typeof gift.giftAmount === "number" &&
    typeof gift.currency === "string" &&
    typeof gift.coverFees === "boolean" &&
    (gift.status === "active" || gift.status === "paused" || gift.status === "cancelled") &&
    typeof gift.createdAt === "string" &&
    typeof gift.last4 === "string"
  );
}

function sameGifts(a: StoredGift[], b: StoredGift[]) {
  return a.length === b.length && a.every((gift, index) => JSON.stringify(gift) === JSON.stringify(b[index]));
}

function readGifts(): StoredGift[] {
  if (typeof window === "undefined") return EMPTY_GIFTS;

  try {
    const raw = window.localStorage.getItem(GIFTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(parsed) ? parsed.filter(isStoredGift) : [];
    if (!sameGifts(next, giftsCache)) giftsCache = next;
  } catch {
    giftsCache = EMPTY_GIFTS;
  }

  return giftsCache;
}

export function subscribeGifts(callback: () => void) {
  window.addEventListener(GIFTS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(GIFTS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getGiftsSnapshot() {
  return readGifts();
}

export function getServerGiftsSnapshot() {
  return EMPTY_GIFTS;
}

function persistGifts(gifts: StoredGift[]) {
  try {
    window.localStorage.setItem(GIFTS_KEY, JSON.stringify(gifts));
  } catch {
    // Storage may be blocked; the in-memory list still works for this tab.
  }
  window.dispatchEvent(new Event(GIFTS_EVENT));
}

export function saveMonthlyGift(input: {
  campaignSlug: string;
  email: string;
  giftAmount: number;
  currency: string;
  coverFees: boolean;
  last4?: string;
}) {
  const gift: StoredGift = {
    id: "GV-M-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
    campaignSlug: input.campaignSlug,
    email: input.email,
    giftAmount: input.giftAmount,
    currency: input.currency,
    coverFees: input.coverFees,
    status: "active",
    createdAt: new Date().toISOString(),
    last4: (input.last4 ?? "4242").slice(-4),
  };

  giftsCache = [gift, ...readGifts()];
  persistGifts(giftsCache);
  return gift;
}

export function updateGift(
  id: string,
  patch: Partial<Pick<StoredGift, "status" | "giftAmount" | "last4">>,
) {
  const current = readGifts();
  giftsCache = current.map((gift) => (gift.id === id ? { ...gift, ...patch } : gift));
  persistGifts(giftsCache);
}

export function processingFee(amount: number) {
  return Math.round((amount * 0.029 + 0.3) * 100) / 100;
}

export function nextChargeDate(createdAt: string) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}

export function readDraft(): GiftDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const draft = parsed as Partial<GiftDraft>;
    if (
      typeof draft.campaignSlug !== "string" ||
      typeof draft.amount !== "number" ||
      typeof draft.currency !== "string" ||
      typeof draft.monthly !== "boolean" ||
      typeof draft.coverFees !== "boolean" ||
      typeof draft.step !== "number"
    ) {
      return null;
    }

    return {
      campaignSlug: draft.campaignSlug,
      amount: draft.amount,
      currency: draft.currency,
      monthly: draft.monthly,
      coverFees: draft.coverFees,
      step: Math.min(3, Math.max(1, Math.round(draft.step))),
    };
  } catch {
    return null;
  }
}

export function writeDraft(draft: GiftDraft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // A blocked storage API should not break giving.
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing else to do.
  }
}

export function readCurrencyPreference(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CURRENCY_KEY);
    return value && ["USD", "EUR", "GBP", "CAD", "AUD"].includes(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeCurrencyPreference(currency: string) {
  try {
    window.localStorage.setItem(CURRENCY_KEY, currency);
  } catch {
    // A blocked storage API should not break currency selection.
  }
}
