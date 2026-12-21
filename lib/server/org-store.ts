import "server-only";

import type { TimelineEntry, UploadedDocument, VerificationState } from "@/lib/org-onboarding";
import type { OrganisationApplicationInput } from "@/lib/api/org-validation";

/**
 * Process-local intake store for Work 8. It holds document *metadata only* —
 * file bytes are hashed and discarded in the upload route. Authentication
 * arrives in Work 9, the reviewer console in Work 10 and a shared durable
 * store in Work 22. Nothing here is written to disk or committed to git.
 */

type StoredUpload = UploadedDocument & { intakeId: string; consumedAt?: string };

export type StoredApplication = {
  reference: string;
  viewToken: string;
  intakeId: string;
  details: Pick<
    OrganisationApplicationInput,
    | "legalName"
    | "tradingName"
    | "legalRecipientName"
    | "country"
    | "registrationNumber"
    | "website"
    | "contactEmail"
    | "purpose"
    | "settlementCurrency"
  >;
  documents: UploadedDocument[];
  state: VerificationState;
  timeline: TimelineEntry[];
  createdAt: string;
  updatedAt: string;
};

type OrgStore = {
  uploads: Map<string, StoredUpload>;
  applications: Map<string, StoredApplication>;
};

const globalForStore = globalThis as typeof globalThis & { __givoraOrgStore?: OrgStore };
const store: OrgStore = (globalForStore.__givoraOrgStore ??= {
  uploads: new Map(),
  applications: new Map(),
});

const UPLOAD_TTL_MS = 24 * 60 * 60 * 1000;

function isFresh(upload: StoredUpload) {
  return Date.now() - Date.parse(upload.uploadedAt) < UPLOAD_TTL_MS;
}

export function saveUpload(upload: StoredUpload) {
  store.uploads.set(upload.token, upload);
}

export function countUploads(intakeId: string) {
  let count = 0;
  for (const upload of store.uploads.values()) {
    if (upload.intakeId === intakeId && !upload.consumedAt && isFresh(upload)) count += 1;
  }
  return count;
}

type ExpectedUpload = Pick<UploadedDocument, "token" | "kind" | "name" | "size" | "digest">;

/**
 * Resolve tokens to owned, fresh, unconsumed uploads or return a reason.
 * Submitted metadata must match what the upload route recorded, otherwise a
 * caller could relabel a supporting file as a required document.
 */
export function resolveUploads(intakeId: string, expected: ExpectedUpload[]) {
  for (const item of expected) {
    const upload = store.uploads.get(item.token);

    if (
      !upload ||
      !isFresh(upload) ||
      upload.intakeId !== intakeId ||
      upload.consumedAt ||
      upload.kind !== item.kind ||
      upload.name !== item.name ||
      upload.size !== item.size ||
      upload.digest !== item.digest
    ) {
      return { ok: false as const, token: item.token };
    }
  }

  const consumedAt = new Date().toISOString();
  const documents = expected.map((item) => {
    const upload = store.uploads.get(item.token)!;
    upload.consumedAt = consumedAt;

    return {
      token: upload.token,
      kind: upload.kind,
      name: upload.name,
      size: upload.size,
      mime: upload.mime,
      digest: upload.digest,
      uploadedAt: upload.uploadedAt,
    };
  });

  return { ok: true as const, documents };
}

export function saveApplication(application: StoredApplication) {
  store.applications.set(application.reference, application);
}

export function findApplication(reference: string, token: string) {
  const application = store.applications.get(reference);
  if (!application || application.viewToken !== token) return null;
  return application;
}
