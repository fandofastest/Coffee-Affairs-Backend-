import mongoose, { Schema, type InferSchemaType } from "mongoose";

const FeedbackSchema = new Schema(
  {
    name: { type: String, required: false, trim: true },
    email: { type: String, required: false, trim: true },
    message: { type: String, required: true, trim: true },
    rating: { type: Number, required: false, min: 1, max: 5 },
  },
  { timestamps: true },
);

export type Feedback = InferSchemaType<typeof FeedbackSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const FeedbackModel =
  mongoose.models.Feedback || mongoose.model("Feedback", FeedbackSchema);
