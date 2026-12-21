import { z } from "zod";
import { ROLES } from "@/lib/auth";

export const emailSchema = z.object({
  email: z.string().trim().email().max(200).transform((v) => v.toLowerCase()),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email().max(200).transform((v) => v.toLowerCase()),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export const roleSchema = z.object({
  role: z.enum(ROLES),
});

export const upgradeSchema = z.object({
  email: z.string().trim().email().max(200).transform((v) => v.toLowerCase()),
  giftIds: z.array(z.string().min(1).max(120)).max(50).default([]),
});

export const passkeyRegisterVerifySchema = z.object({
  email: z.string().trim().email().max(200).transform((v) => v.toLowerCase()),
  response: z.custom<unknown>((v) => typeof v === "object" && v !== null, "Missing passkey response"),
});

export const passkeyLoginVerifySchema = z.object({
  response: z.custom<unknown>((v) => typeof v === "object" && v !== null, "Missing passkey response"),
});
