import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { MenuItemModel } from "@/models/MenuItem";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  try {
    await connectDb();
    const items = await MenuItemModel.find({ isAvailable: true })
      .sort({ createdAt: -1 })
      .lean();
    return withCors(jsonOk({ menu: items }), req);
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
