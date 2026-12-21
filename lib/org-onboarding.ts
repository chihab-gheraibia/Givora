/**
 * Shared, client-safe vocabulary for organisation onboarding.
 * No secrets, no server imports: both the form and the API use these rules.
 */

export const VERIFICATION_STATES = [
  "submitted",
  "documents_check",
  "in_review",
  "changes_requested",
  "approved",
  "rejected",
  "withdrawn",
] as const;

export type VerificationState = (typeof VERIFICATION_STATES)[number];

export const VERIFICATION_LABELS: Record<VerificationState, string> = {
  submitted: "Submitted",
  documents_check: "Document check",
  in_review: "In review",
  changes_requested: "Changes requested",
  approved: "Approved",
  rejected: "Not approved",
  withdrawn: "Withdrawn",
};

export const VERIFICATION_HELP: Record<VerificationState, string> = {
  submitted: "We have your application. It has not been opened by a reviewer yet.",
  documents_check: "A reviewer is checking that your documents are readable and match the legal entity.",
  in_review: "The application is with a reviewer. Payouts stay paused during this step.",
  changes_requested: "We need an updated document or clarification. You can submit a new version.",
  approved: "Verification is active. Campaigns and payouts can be enabled.",
  rejected: "This application cannot be approved as submitted. You may apply again with corrected information.",
  withdrawn: "You withdrew this application. No further review will take place.",
};

export const VERIFICATION_TRANSITIONS: Record<VerificationState, VerificationState[]> = {
  submitted: ["documents_check", "withdrawn"],
  documents_check: ["in_review", "changes_requested", "withdrawn"],
  in_review: ["approved", "changes_requested", "rejected"],
  changes_requested: ["documents_check", "withdrawn"],
  approved: [],
  rejected: [],
  withdrawn: [],
};

export function canTransition(from: VerificationState, to: VerificationState) {
  return VERIFICATION_TRANSITIONS[from].includes(to);
}

export type TimelineEntry = {
  state: VerificationState;
  at: string;
  note: string;
};

export const DOCUMENT_KINDS = [
  {
    value: "registration",
    label: "Registration certificate",
    hint: "Company register extract, charity registration or equivalent proof of legal existence.",
    required: true,
  },
  {
    value: "identity",
    label: "Authorised signatory ID",
    hint: "Passport or national ID of the person authorised to act for the organisation.",
    required: true,
  },
  {
    value: "bank",
    label: "Proof of bank ownership",
    hint: "A bank statement or letter showing the account name matches the legal entity.",
    required: true,
  },
  {
    value: "supporting",
    label: "Supporting document",
    hint: "Optional proof of address, audit report or other evidence you want reviewed.",
    required: false,
  },
] as const;

export type DocumentKind = (typeof DOCUMENT_KINDS)[number]["value"];
export const DOCUMENT_KIND_VALUES = DOCUMENT_KINDS.map((item) => item.value) as [
  DocumentKind,
  ...DocumentKind[],
];

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENTS_PER_KIND = 3;
export const ACCEPTED_DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;

export const SETTLEMENT_CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD"] as const;

export type UploadedDocument = {
  token: string;
  kind: DocumentKind;
  name: string;
  size: number;
  mime: string;
  digest: string;
  uploadedAt: string;
};

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Browser-side checks. The API repeats all of these before accepting a file. */
export function fileProblem(file: { name: string; size: number; type: string }) {
  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type as (typeof ACCEPTED_DOCUMENT_TYPES)[number])) {
    return "Use a PDF, JPG or PNG file.";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_DOCUMENT_BYTES) return "Files must be 5 MB or smaller.";
  if (!file.name.trim() || file.name.length > 200) return "Give the file a name under 200 characters.";
  if (/[\\/]/.test(file.name)) return "File names cannot contain path separators.";
  return null;
}

/** ISO 3166-1 alpha-2 list used for the country of legal registration. */
export const COUNTRIES: { code: string; name: string }[] = [
  { code: "AR", name: "Argentina" },
  { code: "AU", name: "Australia" },
  { code: "AT", name: "Austria" },
  { code: "BD", name: "Bangladesh" },
  { code: "BE", name: "Belgium" },
  { code: "BR", name: "Brazil" },
  { code: "CA", name: "Canada" },
  { code: "CL", name: "Chile" },
  { code: "CN", name: "China" },
  { code: "CO", name: "Colombia" },
  { code: "CZ", name: "Czechia" },
  { code: "DE", name: "Germany" },
  { code: "DK", name: "Denmark" },
  { code: "DZ", name: "Algeria" },
  { code: "EG", name: "Egypt" },
  { code: "ES", name: "Spain" },
  { code: "ET", name: "Ethiopia" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "GB", name: "United Kingdom" },
  { code: "GH", name: "Ghana" },
  { code: "GR", name: "Greece" },
  { code: "HU", name: "Hungary" },
  { code: "ID", name: "Indonesia" },
  { code: "IE", name: "Ireland" },
  { code: "IL", name: "Israel" },
  { code: "IN", name: "India" },
  { code: "IT", name: "Italy" },
  { code: "JP", name: "Japan" },
  { code: "KE", name: "Kenya" },
  { code: "KR", name: "South Korea" },
  { code: "LK", name: "Sri Lanka" },
  { code: "MA", name: "Morocco" },
  { code: "MX", name: "Mexico" },
  { code: "MY", name: "Malaysia" },
  { code: "NG", name: "Nigeria" },
  { code: "NL", name: "Netherlands" },
  { code: "NO", name: "Norway" },
  { code: "NP", name: "Nepal" },
  { code: "NZ", name: "New Zealand" },
  { code: "PE", name: "Peru" },
  { code: "PH", name: "Philippines" },
  { code: "PK", name: "Pakistan" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "RO", name: "Romania" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SE", name: "Sweden" },
  { code: "SG", name: "Singapore" },
  { code: "SN", name: "Senegal" },
  { code: "TH", name: "Thailand" },
  { code: "TN", name: "Tunisia" },
  { code: "TR", name: "Türkiye" },
  { code: "TZ", name: "Tanzania" },
  { code: "UA", name: "Ukraine" },
  { code: "UG", name: "Uganda" },
  { code: "US", name: "United States" },
  { code: "VN", name: "Vietnam" },
  { code: "ZA", name: "South Africa" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "CH", name: "Switzerland" },
];

export const COUNTRY_MAP = new Map(COUNTRIES.map((country) => [country.code, country.name]));
