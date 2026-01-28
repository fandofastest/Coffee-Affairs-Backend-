import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { PromotionModel } from "@/models/Promotion";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  try {
    await connectDb();
    const promotions = await PromotionModel.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    return withCors(jsonOk({ promotions }), req);
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
