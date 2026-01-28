import crypto from "crypto";
import { sign, verify, type JwtPayload as JwtLibPayload, type SignOptions } from "jsonwebtoken";
import type { NextRequest } from "next/server";

export type JwtRole = "admin";
export type JwtPayload = {
  role: JwtRole;
};

type HttpError = Error & { status: number };

function httpError(status: number, message: string): HttpError {
  const err = new Error(message) as HttpError;
  err.status = status;
  return err;
}

function requiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} env var`);
  return v;
}

const ADMIN_EMAIL = requiredEnv("ADMIN_EMAIL");
const ADMIN_PASSWORD = requiredEnv("ADMIN_PASSWORD");
const JWT_SECRET = requiredEnv("JWT_SECRET");

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest();
}

export function safeEqual(a: string, b: string) {
  const aBuf = sha256(a);
  const bBuf = sha256(b);
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function validateAdminCredentials(email: string, password: string): boolean {
  if (email !== ADMIN_EMAIL) return false;
  return safeEqual(password, ADMIN_PASSWORD);
}

export function signAdminToken(expiresIn: SignOptions["expiresIn"] = "2h"): string {
  return sign({ role: "admin" satisfies JwtRole }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn,
  });
}

export function verifyToken(token: string): JwtPayload {
  const decoded = verify(token, JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof decoded === "string" || typeof decoded !== "object" || decoded === null) {
    throw new Error("Invalid token");
  }
  const role = (decoded as JwtLibPayload & { role?: unknown }).role;
  if (role !== "admin") throw new Error("Invalid role");
  return { role };
}

export function getBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const [scheme, token] = auth.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

export function requireAdmin(req: NextRequest): JwtPayload {
  const token = getBearerToken(req);
  if (!token) {
    throw httpError(401, "UNAUTHORIZED");
  }

  try {
    const payload = verifyToken(token);
    if (payload.role !== "admin") {
      throw httpError(403, "FORBIDDEN");
    }
    return payload;
  } catch {
    throw httpError(401, "UNAUTHORIZED");
  }
}
