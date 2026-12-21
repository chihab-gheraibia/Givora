import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { uploadFieldsSchema, validationDetails } from "@/lib/api/org-validation";
import {
  ACCEPTED_DOCUMENT_TYPES,
  MAX_DOCUMENT_BYTES,
  fileProblem,
} from "@/lib/org-onboarding";
import { countUploads, saveUpload } from "@/lib/server/org-store";

export const dynamic = "force-dynamic";

const MAX_TOTAL_UPLOADS = 12;

/** Check the first bytes so a renamed executable cannot pass as a PDF. */
function magicMatches(bytes: Uint8Array, mime: string) {
  if (mime === "application/pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return false;
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "org-upload"), limit: 20 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many upload attempts", {
      headers: rateLimitHeaders(limited),
    });
  }

  const headers = rateLimitHeaders(limited);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(requestId, "BAD_REQUEST", "Expected multipart/form-data", { headers });
  }

  const fields = uploadFieldsSchema.safeParse({
    intakeId: form.get("intakeId"),
    kind: form.get("kind"),
  });

  if (!fields.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid upload details", {
      details: validationDetails(fields.error),
      headers,
    });
  }

  const file = form.get("file");

  if (!(file instanceof File)) {
    return fail(requestId, "BAD_REQUEST", "Attach one document as 'file'", { headers });
  }

  const problem = fileProblem(file);

  if (problem) {
    return fail(requestId, "BAD_REQUEST", problem, { headers });
  }

  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type as (typeof ACCEPTED_DOCUMENT_TYPES)[number])) {
    return fail(requestId, "BAD_REQUEST", "Unsupported document type", { headers });
  }

  if (countUploads(fields.data.intakeId) >= MAX_TOTAL_UPLOADS) {
    return fail(requestId, "BAD_REQUEST", "Too many documents for this intake", { headers });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (bytes.byteLength > MAX_DOCUMENT_BYTES || !magicMatches(bytes, file.type)) {
    return fail(requestId, "BAD_REQUEST", "File contents do not match the declared type", { headers });
  }

  const digestArray = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const digest = Array.from(digestArray)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const uploadedAt = new Date().toISOString();

  saveUpload({
    token,
    intakeId: fields.data.intakeId,
    kind: fields.data.kind,
    name: file.name,
    size: file.size,
    mime: file.type,
    digest,
    uploadedAt,
  });

  return ok(
    {
      token,
      kind: fields.data.kind,
      name: file.name,
      size: file.size,
      mime: file.type,
      digest,
      uploadedAt,
      retained: false,
    },
    requestId,
    {
      status: 201,
      headers: { ...headers, "X-Content-Type-Options": "nosniff" },
      meta: { note: "Bytes are validated and hashed, then discarded. Object storage arrives with KYB in Work 12." },
    },
  );
}
