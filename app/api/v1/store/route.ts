import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { StoreModel } from "@/models/Store";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  try {
    await connectDb();
    const store = await StoreModel.findOne().sort({ createdAt: -1 }).lean();
    return withCors(jsonOk({ store }), req);
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
