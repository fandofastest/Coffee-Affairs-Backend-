import type { NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { menuItemUpdateSchema } from "@/lib/validation";
import { MenuItemModel } from "@/models/MenuItem";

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

export async function PUT(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    requireAdmin(req);
    await connectDb();

    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = menuItemUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const updateDoc: Record<string, unknown> = { ...parsed.data };
    if (typeof parsed.data.categoryId === "string") {
      if (!mongoose.Types.ObjectId.isValid(parsed.data.categoryId)) {
        return withCors(
          jsonError("Invalid request", 400, "VALIDATION_ERROR"),
          req,
        );
      }
      updateDoc.categoryId = new mongoose.Types.ObjectId(parsed.data.categoryId);
    }

    const updated = await MenuItemModel.findByIdAndUpdate(id, updateDoc, {
      new: true,
    });
    if (!updated) {
      return withCors(jsonError("Not found", 404, "NOT_FOUND"), req);
    }

    return withCors(
      jsonOk({
        id: updated._id.toString(),
        name: updated.name,
        description: updated.description,
        price: updated.price,
        currency: updated.currency,
        categoryId: updated.categoryId,
        imageUrl: updated.imageUrl,
        isAvailable: updated.isAvailable,
      }),
      req,
    );
  } catch (e: unknown) {
    const status = getStatus(e);
    if (status === 401) {
      return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    }
    if (status === 403) {
      return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    }
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    requireAdmin(req);
    await connectDb();

    const { id } = await ctx.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const deleted = await MenuItemModel.findByIdAndDelete(id);
    if (!deleted) {
      return withCors(jsonError("Not found", 404, "NOT_FOUND"), req);
    }

    return withCors(jsonOk({ ok: true }), req);
  } catch (e: unknown) {
    const status = getStatus(e);
    if (status === 401) {
      return withCors(jsonError("Unauthorized", 401, "UNAUTHORIZED"), req);
    }
    if (status === 403) {
      return withCors(jsonError("Forbidden", 403, "FORBIDDEN"), req);
    }
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
