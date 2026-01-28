import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { CategoryModel } from "@/models/Category";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  try {
    await connectDb();
    const categories = await CategoryModel.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    return withCors(jsonOk({ categories }), req);
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
