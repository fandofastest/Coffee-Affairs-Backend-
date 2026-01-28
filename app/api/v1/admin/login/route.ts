import type { NextRequest } from "next/server";
import { signAdminToken, validateAdminCredentials } from "@/lib/auth";
import { corsPreflight, withCors } from "@/lib/cors";
import { jsonError, jsonOk } from "@/lib/response";
import { adminLoginSchema } from "@/lib/validation";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const { email, password } = parsed.data;

    const ok = validateAdminCredentials(email, password);
    if (!ok) {
      return withCors(
        jsonError("Invalid credentials", 401, "UNAUTHORIZED"),
        req,
      );
    }

    const token = signAdminToken("2h");
    return withCors(jsonOk({ token, role: "admin" }), req);
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
