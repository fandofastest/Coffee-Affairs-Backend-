import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { menuItemCreateSchema } from "@/lib/validation";
import { MenuItemModel } from "@/models/MenuItem";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  try {
    requireAdmin(req);
    await connectDb();

    const items = await MenuItemModel.find({})
      .sort({ createdAt: -1 })
      .lean();

    return withCors(jsonOk({ menu: items }), req);
  } catch (e: unknown) {
    const status =
      typeof e === "object" &&
      e !== null &&
      "status" in e &&
      typeof (e as Record<string, unknown>).status === "number"
        ? ((e as Record<string, unknown>).status as number)
        : 500;
    if (status === 401) {
      return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    }
    if (status === 403) {
      return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    }
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}

export async function POST(req: NextRequest) {
  try {
    requireAdmin(req);
    await connectDb();

    const body = await req.json().catch(() => null);
    const parsed = menuItemCreateSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const created = await MenuItemModel.create({
      ...parsed.data,
      categoryId: new mongoose.Types.ObjectId(parsed.data.categoryId),
    });

    return withCors(
      jsonOk(
        {
          id: (created._id as mongoose.Types.ObjectId).toString(),
        },
        { status: 201 },
      ),
      req,
    );
  } catch (e: unknown) {
    const status =
      typeof e === "object" &&
      e !== null &&
      "status" in e &&
      typeof (e as Record<string, unknown>).status === "number"
        ? ((e as Record<string, unknown>).status as number)
        : 500;
    if (status === 401) {
      return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    }
    if (status === 403) {
      return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    }
    if (
      typeof e === "object" &&
      e !== null &&
      "name" in e &&
      (e as Record<string, unknown>).name === "CastError"
    ) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
