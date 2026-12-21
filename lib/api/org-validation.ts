import { z } from "zod";
import {
  DOCUMENT_KIND_VALUES,
  MAX_DOCUMENTS_PER_KIND,
  SETTLEMENT_CURRENCIES,
} from "@/lib/org-onboarding";

export { validationDetails } from "./validation";

const intakeId = z
  .string()
  .min(8)
  .max(64)
  .regex(/^[A-Za-z0-9._-]+$/, "Invalid intake reference");

const documentKind = z.enum(DOCUMENT_KIND_VALUES);

export const uploadFieldsSchema = z.object({
  intakeId,
  kind: documentKind,
});

export const organisationApplicationSchema = z
  .object({
    intakeId,
    legalName: z.string().trim().min(2).max(160),
    tradingName: z.string().trim().max(160).optional().default(""),
    legalRecipientName: z.string().trim().min(2).max(160),
    country: z
      .string()
      .trim()
      .length(2, "Choose the country where the entity is registered")
      .transform((value) => value.toUpperCase()),
    registrationNumber: z.string().trim().min(2).max(80),
    website: z.string().trim().max(200).optional().default(""),
    contactEmail: z.email(),
    purpose: z.string().trim().min(40, "Describe the use of funds in at least 40 characters").max(1200),
    settlementCurrency: z.enum(SETTLEMENT_CURRENCIES),
    documents: z
      .array(
        z.object({
          token: z.string().min(16).max(128),
          kind: documentKind,
          name: z.string().max(200),
          size: z.number().int().positive(),
          digest: z.string().regex(/^[a-f0-9]{64}$/),
        }),
      )
      .min(3, "Attach the three required documents")
      .max(12),
    accuracyConsent: z.literal(true),
    contactConsent: z.boolean().default(false),
  })
  .strict()
  .refine(
    (value) => {
      const kinds = value.documents.map((document) => document.kind);
      return kinds.includes("registration") && kinds.includes("identity") && kinds.includes("bank");
    },
    { path: ["documents"], message: "Registration, identity and bank documents are all required" },
  )
  .refine(
    (value) => {
      const counts = new Map<DocumentKindKey, number>();
      for (const document of value.documents) {
        const key = document.kind as DocumentKindKey;
        counts.set(key, (counts.get(key) ?? 0) + 1);
        if ((counts.get(key) ?? 0) > MAX_DOCUMENTS_PER_KIND) return false;
      }
      return true;
    },
    { path: ["documents"], message: `No more than ${MAX_DOCUMENTS_PER_KIND} files per document type` },
  )
  .refine(
    (value) => new Set(value.documents.map((document) => document.token)).size === value.documents.length,
    { path: ["documents"], message: "Each document can only be attached once" },
  );

type DocumentKindKey = "registration" | "identity" | "bank" | "supporting";

export const applicationStatusSchema = z.object({
  reference: z
    .string()
    .min(6)
    .max(64)
    .regex(/^[A-Za-z0-9-]+$/, "Invalid application reference"),
  token: z.string().min(16).max(128),
});

export type OrganisationApplicationInput = z.infer<typeof organisationApplicationSchema>;
