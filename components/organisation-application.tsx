"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import {
  COUNTRIES,
  COUNTRY_MAP,
  DOCUMENT_KINDS,
  MAX_DOCUMENTS_PER_KIND,
  SETTLEMENT_CURRENCIES,
  fileProblem,
  formatBytes,
  type DocumentKind,
  type UploadedDocument,
} from "@/lib/org-onboarding";

type Details = {
  legalName: string;
  tradingName: string;
  legalRecipientName: string;
  country: string;
  registrationNumber: string;
  website: string;
  contactEmail: string;
  purpose: string;
  settlementCurrency: string;
};

type Slot = {
  id: string;
  file: File;
  token?: string;
  digest?: string;
  uploading: boolean;
  error?: string;
};

type FilesState = Record<DocumentKind, Slot[]>;

type Result = { reference: string; viewToken: string; statusUrl: string };

const STEPS = ["Organisation", "Purpose", "Documents", "Review"];

const emptyDetails: Details = {
  legalName: "",
  tradingName: "",
  legalRecipientName: "",
  country: "",
  registrationNumber: "",
  website: "",
  contactEmail: "",
  purpose: "",
  settlementCurrency: "USD",
};

function emptyFiles(): FilesState {
  return { registration: [], identity: [], bank: [], supporting: [] };
}

function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">
        {label} {required && <span className="text-coral">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-2 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-2 text-xs text-coral">{error}</p>}
    </div>
  );
}

export function OrganisationApplication() {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [files, setFiles] = useState<FilesState>(emptyFiles);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [intakeId, setIntakeId] = useState("");
  const [accurate, setAccurate] = useState(false);
  const [contact, setContact] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const submitKey = useRef("");

  useEffect(() => {
    setIntakeId(crypto.randomUUID());
    submitKey.current = "givora-org-" + crypto.randomUUID();
  }, []);

  function setDetail<K extends keyof Details>(key: K, value: Details[K]) {
    setDetails((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validate(currentStep: number) {
    const found: Record<string, string> = {};

    if (currentStep === 0) {
      if (details.legalName.trim().length < 2) found.legalName = "Enter the registered legal name.";
      if (details.legalRecipientName.trim().length < 2) {
        found.legalRecipientName = "This name appears on campaign pages and receipts.";
      }
      if (!COUNTRY_MAP.has(details.country)) found.country = "Choose the country of registration.";
      if (details.registrationNumber.trim().length < 2) found.registrationNumber = "Enter a registration number.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.contactEmail)) found.contactEmail = "Enter a valid email address.";
      if (details.website && !/^https?:\/\//.test(details.website)) found.website = "Start with https:// or leave blank.";
    }

    if (currentStep === 1) {
      if (details.purpose.trim().length < 40) found.purpose = "Describe the use of funds in at least 40 characters.";
      if (!SETTLEMENT_CURRENCIES.includes(details.settlementCurrency as (typeof SETTLEMENT_CURRENCIES)[number])) {
        found.settlementCurrency = "Choose a settlement currency.";
      }
    }

    if (currentStep === 2) {
      for (const kind of DOCUMENT_KINDS) {
        const slots = files[kind.value];
        if (kind.required && !slots.some((slot) => slot.token && !slot.error)) {
          found[`doc-${kind.value}`] = kind.required ? "Attach at least one readable file." : "";
        }
        if (slots.some((slot) => slot.uploading)) {
          found[`doc-${kind.value}`] = "Wait for the upload to finish.";
        }
      }
    }

    if (currentStep === 3 && !accurate) found.accuracy = "Confirm the information is accurate.";

    return found;
  }

  function showErrors(found: Record<string, string>) {
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.setTimeout(() => errorRef.current?.focus(), 0);
      return false;
    }
    return true;
  }

  async function uploadFile(kind: DocumentKind, slotId: string, file: File) {
    if (!intakeId) {
      setFiles((current) => ({
        ...current,
        [kind]: current[kind].map((slot) =>
          slot.id === slotId ? { ...slot, uploading: false, error: "Intake is still starting. Try again." } : slot,
        ),
      }));
      return;
    }

    const body = new FormData();
    body.set("intakeId", intakeId);
    body.set("kind", kind);
    body.set("file", file);

    try {
      const response = await fetch("/api/uploads", { method: "POST", body });
      const json = (await response.json()) as {
        ok: boolean;
        data?: UploadedDocument & { digest: string };
        error?: { message: string };
      };

      if (!response.ok || !json.ok || !json.data) {
        throw new Error(json.error?.message ?? "Upload failed");
      }

      setFiles((current) => ({
        ...current,
        [kind]: current[kind].map((slot) =>
          slot.id === slotId
            ? { ...slot, uploading: false, token: json.data?.token, digest: json.data?.digest }
            : slot,
        ),
      }));
    } catch (error) {
      setFiles((current) => ({
        ...current,
        [kind]: current[kind].map((slot) =>
          slot.id === slotId
            ? { ...slot, uploading: false, error: error instanceof Error ? error.message : "Upload failed" }
            : slot,
        ),
      }));
    }
  }

  function addFiles(kind: DocumentKind, selected: FileList | File[] | null) {
    if (!selected) return;
    const incoming = Array.from(selected);
    setErrors({});

    // Build slots outside the state updater: React may call updaters twice and
    // starting requests from one would upload every file more than once.
    const slots: Slot[] = [];
    for (const file of incoming) {
      const problem = fileProblem(file);
      if (problem) {
        slots.push({ id: crypto.randomUUID(), file, uploading: false, error: problem });
        continue;
      }
      if (files[kind].length + slots.length >= MAX_DOCUMENTS_PER_KIND) {
        slots.push({
          id: crypto.randomUUID(),
          file,
          uploading: false,
          error: `Up to ${MAX_DOCUMENTS_PER_KIND} files per document type.`,
        });
        continue;
      }

      slots.push({ id: crypto.randomUUID(), file, uploading: true });
    }

    setFiles((current) => ({ ...current, [kind]: [...current[kind], ...slots] }));

    for (const slot of slots) {
      if (slot.uploading && !slot.error) void uploadFile(kind, slot.id, slot.file);
    }
  }

  function onDrop(kind: DocumentKind, event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    addFiles(kind, event.dataTransfer.files);
  }

  function removeFile(kind: DocumentKind, id: string) {
    setFiles((current) => ({ ...current, [kind]: current[kind].filter((slot) => slot.id !== id) }));
    setErrors({});
  }

  async function submit() {
    if (!showErrors(validate(3)) || !submitKey.current) return;

    const documents = DOCUMENT_KINDS.flatMap((kind) =>
      files[kind.value]
        .filter((slot) => slot.token && slot.digest && !slot.error)
        .map((slot) => ({
          token: slot.token as string,
          kind: kind.value,
          name: slot.file.name,
          size: slot.file.size,
          digest: slot.digest as string,
        })),
    );

    setBusy(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/organisation-applications", {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": submitKey.current },
        body: JSON.stringify({
          intakeId,
          ...details,
          purpose: details.purpose.trim(),
          documents,
          accuracyConsent: accurate,
          contactConsent: contact,
        }),
      });
      const json = (await response.json()) as {
        ok: boolean;
        data?: Result;
        error?: { message: string; details?: { path: string; message: string }[] };
      };

      if (!response.ok || !json.ok || !json.data) {
        const issue = json.error?.details?.[0];
        throw new Error(issue ? `${issue.path}: ${issue.message}` : (json.error?.message ?? "Submission failed"));
      }

      try {
        window.sessionStorage.setItem(
          "givora-org-status",
          JSON.stringify({ reference: json.data.reference, viewToken: json.data.viewToken }),
        );
      } catch {
        // Status remains reachable through the link on this screen.
      }
      setResult(json.data);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <section className="glass rounded-3xl p-7 md:p-10" aria-labelledby="application-done">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint/15 text-mint">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 id="application-done" className="mt-5 text-2xl font-extrabold">Application received</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-soft">
          Keep this reference private. The matching view token is saved in this browser tab so you can
          return to the status page without an account.
        </p>
        <dl className="mt-6 grid gap-4 rounded-2xl border border-subtle bg-surface p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">Reference</dt>
            <dd className="mt-1 font-mono text-sm font-bold">{result.reference}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">State</dt>
            <dd className="mt-1 text-sm font-bold">Submitted</dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link href={result.statusUrl} className="btn btn-primary">Track verification <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/verify" className="btn btn-ghost">What happens next</Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          Work 8 stores this intake in server memory for demonstration. A reviewer console arrives in Work 10.
        </p>
      </section>
    );
  }

  return (
    <section className="glass rounded-3xl p-6 md:p-10" aria-labelledby="application-heading">
      <h2 id="application-heading" className="sr-only">Organisation verification application</h2>

      <ol className="grid gap-2 sm:grid-cols-4" aria-label="Application progress">
        {STEPS.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
              index === step ? "border-mint/50 bg-mint/10 text-mint" : "border-subtle text-muted"
            }`}
          >
            <span className="mr-2 font-mono">{String(index + 1).padStart(2, "0")}</span>
            {label}
          </li>
        ))}
      </ol>

      <div ref={errorRef} tabIndex={-1} aria-live="polite">
        {Object.keys(errors).length > 0 && (
          <div role="alert" className="mt-6 rounded-2xl border border-coral/40 bg-coral/10 p-4 text-sm">
            <p className="font-bold">A few details need attention</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-soft">
              {Object.entries(errors).map(([key, message]) => (
                <li key={key}>{message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {step === 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Field id="legalName" label="Legal entity name" required error={errors.legalName} hint="Exactly as it appears on your registration document.">
            <input id="legalName" className="field" value={details.legalName} onChange={(e) => setDetail("legalName", e.target.value)} autoComplete="organization" />
          </Field>
          <Field id="tradingName" label="Trading name" hint="Optional public-facing name.">
            <input id="tradingName" className="field" value={details.tradingName} onChange={(e) => setDetail("tradingName", e.target.value)} />
          </Field>
          <Field id="legalRecipientName" label="Legal recipient name" required error={errors.legalRecipientName} hint="Shown on campaign pages and donor receipts.">
            <input id="legalRecipientName" className="field" value={details.legalRecipientName} onChange={(e) => setDetail("legalRecipientName", e.target.value)} />
          </Field>
          <Field id="country" label="Country of registration" required error={errors.country}>
            <select id="country" className="field" value={details.country} onChange={(e) => setDetail("country", e.target.value)}>
              <option value="">Choose a country</option>
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>{country.name}</option>
              ))}
            </select>
          </Field>
          <Field id="registrationNumber" label="Registration number" required error={errors.registrationNumber}>
            <input id="registrationNumber" className="field" value={details.registrationNumber} onChange={(e) => setDetail("registrationNumber", e.target.value)} />
          </Field>
          <Field id="website" label="Website" error={errors.website} hint="Optional, but helps reviewers confirm the entity.">
            <input id="website" type="url" className="field" placeholder="https://" value={details.website} onChange={(e) => setDetail("website", e.target.value)} />
          </Field>
          <div className="md:col-span-2">
            <Field id="contactEmail" label="Review contact email" required error={errors.contactEmail} hint="Used only for verification questions.">
              <input id="contactEmail" type="email" className="field" value={details.contactEmail} onChange={(e) => setDetail("contactEmail", e.target.value)} autoComplete="email" />
            </Field>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="mt-8 grid gap-6">
          <Field id="purpose" label="Purpose of funds" required error={errors.purpose} hint="Explain how gifts will be used and who receives them. This becomes the campaign purpose statement.">
            <textarea id="purpose" className="field min-h-40 resize-y" value={details.purpose} onChange={(e) => setDetail("purpose", e.target.value)} maxLength={1200} />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <span>{details.purpose.trim().length} / 1200 characters</span>
            <span>No fundraising claims are published until review.</span>
          </div>
          <Field id="settlementCurrency" label="Preferred settlement currency" required error={errors.settlementCurrency} hint="Donors can still give in their own currency. FX is recorded at the time of each gift.">
            <select id="settlementCurrency" className="field" value={details.settlementCurrency} onChange={(e) => setDetail("settlementCurrency", e.target.value)}>
              {SETTLEMENT_CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="mt-8 grid gap-5">
          <p className="text-sm leading-7 text-soft">
            PDF, JPG or PNG, up to 5 MB each. Files are checked in your browser and again by the API,
            hashed, and not retained in this preview.
          </p>
          {DOCUMENT_KINDS.map((kind) => (
            <fieldset key={kind.value} className="glass rounded-2xl p-5">
              <legend className="px-1 text-sm font-bold">
                {kind.label} {kind.required && <span className="text-coral">*</span>}
              </legend>
              <p className="text-xs leading-6 text-muted">{kind.hint}</p>
              <label
                htmlFor={`file-${kind.value}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => onDrop(kind.value, event)}
                className="mt-4 flex min-h-20 cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-subtle bg-surface px-5 py-4 text-sm"
              >
                <UploadCloud className="h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
                <span>
                  <span className="font-bold">Drop files here or choose them</span>
                  <span className="block text-xs text-muted">Up to {MAX_DOCUMENTS_PER_KIND} files</span>
                </span>
                <input
                  id={`file-${kind.value}`}
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  className="sr-only"
                  onChange={(event) => {
                    addFiles(kind.value, event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>
              {errors[`doc-${kind.value}`] && (
                <p className="mt-2 text-xs text-coral">{errors[`doc-${kind.value}`]}</p>
              )}
              {files[kind.value].length > 0 && (
                <ul className="mt-4 space-y-2">
                  {files[kind.value].map((slot) => (
                    <li key={slot.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface px-4 py-3 text-xs">
                      <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{slot.file.name}</span>
                      <span className="text-muted">{formatBytes(slot.file.size)}</span>
                      {slot.uploading && <Loader2 className="h-4 w-4 animate-spin text-mint" aria-label="Uploading" />}
                      {slot.token && <CheckCircle2 className="h-4 w-4 text-mint" aria-label="Uploaded" />}
                      {slot.error && <span className="text-coral">{slot.error}</span>}
                      <button
                        type="button"
                        onClick={() => removeFile(kind.value, slot.id)}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-subtle"
                        aria-label={`Remove ${slot.file.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="mt-8 grid gap-6">
          <dl className="grid gap-4 rounded-2xl border border-subtle bg-surface p-6 sm:grid-cols-2">
            {[
              ["Legal entity", details.legalName],
              ["Legal recipient", details.legalRecipientName],
              ["Country", COUNTRY_MAP.get(details.country) ?? details.country],
              ["Registration number", details.registrationNumber],
              ["Review contact", details.contactEmail],
              ["Settlement currency", details.settlementCurrency],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">{label}</dt>
                <dd className="mt-1 break-words text-sm font-semibold">{value || "—"}</dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wider text-muted">Purpose of funds</dt>
              <dd className="mt-1 text-sm leading-7 text-soft">{details.purpose}</dd>
            </div>
          </dl>

          <ul className="grid gap-2 sm:grid-cols-2">
            {DOCUMENT_KINDS.flatMap((kind) =>
              files[kind.value]
                .filter((slot) => slot.token)
                .map((slot) => (
                  <li key={slot.id} className="flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-mint" aria-hidden="true" />
                    <span className="font-semibold">{kind.label}</span>
                    <span className="truncate text-muted">{slot.file.name}</span>
                  </li>
                )),
            )}
          </ul>

          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={accurate} onChange={(e) => setAccurate(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--mint)]" />
            <span>I confirm these details and documents are accurate and I am authorised to submit them.</span>
          </label>
          <label className="flex items-start gap-3 text-sm text-soft">
            <input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--mint)]" />
            <span>Email me about verification updates. Optional, separate from the application itself.</span>
          </label>
          {errors.accuracy && <p className="text-xs text-coral">{errors.accuracy}</p>}
          {submitError && <p role="alert" className="rounded-xl border border-coral/40 bg-coral/10 p-4 text-sm text-coral">{submitError}</p>}
        </div>
      )}

      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-7">
        <p className="text-xs text-muted">Step {step + 1} of {STEPS.length}</p>
        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => { setErrors({}); setStep(step - 1); }}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => { if (showErrors(validate(step))) setStep(step + 1); }}
            >
              Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void submit()}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              Submit application
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
