import mongoose, { Schema, type InferSchemaType } from "mongoose";

const PromotionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: false },
    imageUrl: { type: String, required: false },
    startsAt: { type: Date, required: false },
    endsAt: { type: Date, required: false },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export type Promotion = InferSchemaType<typeof PromotionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PromotionModel =
  mongoose.models.Promotion || mongoose.model("Promotion", PromotionSchema);
