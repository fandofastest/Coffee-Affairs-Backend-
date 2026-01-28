import mongoose, { Schema, type InferSchemaType } from "mongoose";

const MenuItemSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: false },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "THB" },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    imageUrl: { type: String, required: false },
    isAvailable: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export type MenuItem = InferSchemaType<typeof MenuItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const MenuItemModel =
  mongoose.models.MenuItem || mongoose.model("MenuItem", MenuItemSchema);
