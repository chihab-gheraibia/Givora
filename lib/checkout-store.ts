import {
  clearDraft,
  readCurrencyPreference,
  readDraft,
  writeCurrencyPreference,
  writeDraft,
  type GiftDraft,
} from "./gift-storage";

export type CurrencySource = "detected" | "saved" | "manual";

export type CheckoutState = {
  campaignSlug: string;
  amount: number;
  custom: string;
  monthly: boolean;
  currency: string;
  currencySource: CurrencySource;
  coverFees: boolean;
  email: string;
  name: string;
  anonymous: boolean;
  marketing: boolean;
  done: boolean;
  txn: string;
  draftRestored: boolean;
  step: number;
  initialized: boolean;
};

const defaultState: CheckoutState = {
  campaignSlug: "",
  amount: 50,
  custom: "",
  monthly: false,
  currency: "USD",
  currencySource: "detected",
  coverFees: false,
  email: "",
  name: "",
  anonymous: false,
  marketing: false,
  done: false,
  txn: "GV-2026-PENDING",
  draftRestored: false,
  step: 1,
  initialized: false,
};

const CHECKOUT_EVENT = "givora-checkout-change";
let checkoutCache: CheckoutState = defaultState;

function detectCurrency() {
  if (typeof navigator === "undefined") return "USD";

  const locale = navigator.language || Intl.DateTimeFormat().resolvedOptions().locale || "en-US";
  const exact: Record<string, string> = {
    "en-US": "USD",
    "en-GB": "GBP",
    "en-CA": "CAD",
    "fr-CA": "CAD",
    "en-AU": "AUD",
    "en-NZ": "AUD",
    "en-IE": "EUR",
    "de-DE": "EUR",
    "fr-FR": "EUR",
    "es-ES": "EUR",
    "it-IT": "EUR",
    "nl-NL": "EUR",
    "pt-PT": "EUR",
  };

  if (exact[locale]) return exact[locale];

  const region = locale.split("-")[1]?.toUpperCase();
  if (region === "GB") return "GBP";
  if (region === "CA") return "CAD";
  if (region === "AU" || region === "NZ") return "AUD";

  const language = locale.split("-")[0].toLowerCase();
  if (["de", "fr", "es", "it", "nl", "pt", "fi", "el", "ie", "at", "be"].includes(language)) return "EUR";

  return "USD";
}

function hydrate(): CheckoutState {
  if (typeof window === "undefined") return checkoutCache;
  if (checkoutCache.initialized) return checkoutCache;

  const draft = readDraft();
  const savedCurrency = readCurrencyPreference();

  if (draft) {
    checkoutCache = {
      ...defaultState,
      campaignSlug: draft.campaignSlug,
      amount: draft.amount,
      monthly: draft.monthly,
      currency: draft.currency,
      currencySource: "saved",
      coverFees: draft.coverFees,
      step: draft.step,
      draftRestored: true,
      initialized: true,
    };
  } else {
    checkoutCache = {
      ...defaultState,
      currency: savedCurrency ?? detectCurrency(),
      currencySource: savedCurrency ? "saved" : "detected",
      initialized: true,
    };
  }

  return checkoutCache;
}

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHECKOUT_EVENT));
}

function persistDraft(state: CheckoutState) {
  if (typeof window === "undefined" || !state.initialized || state.done || !state.campaignSlug) return;

  const draft: GiftDraft = {
    campaignSlug: state.campaignSlug,
    amount: state.custom ? Number(state.custom) || 0 : state.amount,
    currency: state.currency,
    monthly: state.monthly,
    coverFees: state.coverFees,
    step: state.step,
  };
  writeDraft(draft);
}

export function subscribeCheckout(callback: () => void) {
  window.addEventListener(CHECKOUT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHECKOUT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getCheckoutSnapshot() {
  return hydrate();
}

export function getServerCheckoutSnapshot() {
  return defaultState;
}

export function beginCheckout(campaignSlug?: string) {
  const current = hydrate();

  if (current.done) {
    checkoutCache = {
      ...defaultState,
      campaignSlug: campaignSlug ?? "",
      currency: current.currency,
      currencySource: "saved",
      initialized: true,
    };
    emit();
    return;
  }

  if (campaignSlug && current.campaignSlug !== campaignSlug) {
    checkoutCache = { ...current, campaignSlug, initialized: true };
    persistDraft(checkoutCache);
    emit();
  }
}

export function updateCheckout(patch: Partial<CheckoutState>) {
  checkoutCache = { ...hydrate(), ...patch };
  persistDraft(checkoutCache);
  emit();
}

export function changeCheckoutCurrency(currency: string) {
  writeCurrencyPreference(currency);
  updateCheckout({ currency, currencySource: "manual" });
}

export function dismissDraftNotice() {
  updateCheckout({ draftRestored: false });
}

export function completeCheckout(txn: string) {
  clearDraft();
  checkoutCache = { ...hydrate(), done: true, txn };
  emit();
}
