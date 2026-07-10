import mongoose from "mongoose";

const InteractionSchema = new mongoose.Schema(
  {
    guestId: { type: String, required: true, index: true },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    category: { type: String, required: true, lowercase: true },
    brand: { type: String, default: "" },
    action: { type: String, default: "viewed" },
  },
  { timestamps: true }
);

InteractionSchema.index({ guestId: 1, createdAt: -1 });

export default mongoose.models.Interaction ||
  mongoose.model("Interaction", InteractionSchema);
