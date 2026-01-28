import mongoose, { Schema, type InferSchemaType } from "mongoose";

const StoreSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: false },
    phone: { type: String, required: false },
    hours: { type: String, required: false },
    lat: { type: Number, required: false },
    lng: { type: Number, required: false },
  },
  { timestamps: true },
);

export type Store = InferSchemaType<typeof StoreSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const StoreModel =
  mongoose.models.Store || mongoose.model("Store", StoreSchema);
