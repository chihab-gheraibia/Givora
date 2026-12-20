import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "METHOD_NOT_ALLOWED"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "IDEMPOTENCY_CONFLICT"
  | "INTERNAL";

const statusByCode: Record<ApiErrorCode, number> = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  IDEMPOTENCY_CONFLICT: 409,
  INTERNAL: 500,
};

/** Echo a caller-supplied request id when it is safe, otherwise mint one. */
export function getRequestId(request: Request) {
  const supplied = request.headers.get("x-request-id");
  return supplied && /^[A-Za-z0-9._-]{1,128}$/.test(supplied)
    ? supplied
    : crypto.randomUUID();
}

export function ok<T>(
  data: T,
  requestId: string,
  options: {
    status?: number;
    meta?: Record<string, unknown>;
    headers?: Record<string, string>;
  } = {},
) {
  const body = {
    ok: true as const,
    data,
    ...(options.meta ? { meta: options.meta } : {}),
    requestId,
  };

  return NextResponse.json(body, {
    status: options.status ?? 200,
    headers: { "Cache-Control": "no-store", ...options.headers },
  });
}

export function fail(
  requestId: string,
  code: ApiErrorCode,
  message: string,
  options: { details?: unknown; headers?: Record<string, string> } = {},
) {
  const body = {
    ok: false as const,
    error: {
      code,
      message,
      ...(options.details !== undefined ? { details: options.details } : {}),
    },
    requestId,
  };

  return NextResponse.json(body, {
    status: statusByCode[code],
    headers: { "Cache-Control": "no-store", ...options.headers },
  });
}
