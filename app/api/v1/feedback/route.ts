import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { connectDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/response";
import { feedbackCreateSchema } from "@/lib/validation";
import { FeedbackModel } from "@/models/Feedback";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const body = await req.json().catch(() => null);
    const parsed = feedbackCreateSchema.safeParse(body);
    if (!parsed.success) {
      return withCors(
        jsonError("Invalid request", 400, "VALIDATION_ERROR"),
        req,
      );
    }

    const created = await FeedbackModel.create(parsed.data);

    return withCors(
      jsonOk({ id: created._id.toString() }, { status: 201 }),
      req,
    );
  } catch {
    return withCors(jsonError("Internal error", 500, "INTERNAL_ERROR"), req);
  }
}
