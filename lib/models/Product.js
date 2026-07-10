import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    brand: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    imageUrl: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    stockCount: { type: Number, default: 0, min: 0 },
    
    sortOrder: { type: Number, default: 0 },
    
    featured: { type: Boolean, default: false },
  },
  { timestamps: true } 
);

ProductSchema.index({ createdAt: -1, _id: -1 });
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ sortOrder: 1 });

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);
