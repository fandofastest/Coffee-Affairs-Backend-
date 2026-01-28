import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { promotionUpdateSchema } from "@/lib/validation";
import { PromotionModel } from "@/models/Promotion";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

function getStatus(e: unknown): number {
  return typeof e === "object" &&
    e !== null &&
    "status" in e &&
    typeof (e as Record<string, unknown>).status === "number"
    ? ((e as Record<string, unknown>).status as number)
    : 500;
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireAdmin(req);
    await connectDb();

    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return withCors(jsonError("Invalid request", 400, "VALIDATION_ERROR"), req);
    }

    const body = await req.json().catch(() => null);
    const parsed = promotionUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(jsonError("Invalid request", 400, "VALIDATION_ERROR"), req);
    }

    const updateDoc: Record<string, unknown> = { ...parsed.data };
    if (typeof parsed.data.startsAt === "string") updateDoc.startsAt = new Date(parsed.data.startsAt);
    if (typeof parsed.data.endsAt === "string") updateDoc.endsAt = new Date(parsed.data.endsAt);

    const updated = await PromotionModel.findByIdAndUpdate(id, updateDoc, { new: true });
    if (!updated) {
      return withCors(jsonError("Not found", 404, "NOT_FOUND"), req);
    }

    return withCors(
      jsonOk({
        id: updated._id.toString(),
        title: updated.title,
        description: updated.description,
        imageUrl: updated.imageUrl,
        startsAt: updated.startsAt,
        endsAt: updated.endsAt,
        isActive: updated.isActive,
      }),
      req,
    );
  } catch (e: unknown) {
    const status = getStatus(e);
    if (status === 401) return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    if (status === 403) return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireAdmin(req);
    await connectDb();

    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return withCors(jsonError("Invalid request", 400, "VALIDATION_ERROR"), req);
    }

    const deleted = await PromotionModel.findByIdAndDelete(id);
    if (!deleted) {
      return withCors(jsonError("Not found", 404, "NOT_FOUND"), req);
    }

    return withCors(jsonOk({ ok: true }), req);
  } catch (e: unknown) {
    const status = getStatus(e);
    if (status === 401) return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    if (status === 403) return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
