import { connectToDatabase } from "../mongodb";
import Product from "../models/Product";
import Interaction from "../models/Interaction";
import { encodeCursor, decodeCursor } from "../cursor";

function serializeProduct(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    category: doc.category,
    brand: doc.brand,
    price: doc.price,
    discountPercent: doc.discountPercent || 0,
    imageUrl: doc.imageUrl,
    inStock: doc.inStock,
    stockCount: doc.stockCount,
    sortOrder: doc.sortOrder || 0,
    featured: !!doc.featured,
    createdAt: doc.createdAt.toISOString(),
  };
}

export const resolvers = {
  Query: {
    async products(_parent, { first = 12, after, category }) {
      await connectToDatabase();

      const filter = {};
      if (category) filter.category = category.toLowerCase();

      if (after) {
        const decoded = decodeCursor(after);
        if (decoded) {
          const { sortOrder: so, createdAt: cr, id } = decoded;
          const crDate = new Date(cr);
       
          filter.$or = [
            { sortOrder: { $gt: so } },
            { sortOrder: so, createdAt: { $lt: crDate } },
            { sortOrder: so, createdAt: crDate, _id: { $lt: id } },
          ];
        }
      }

      const docs = await Product.find(filter)
        .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
        .limit(first + 1)
        .lean();

      const hasNextPage = docs.length > first;
      const pageDocs = hasNextPage ? docs.slice(0, first) : docs;

      const cursorFor = (doc) => ({
        sortOrder: doc.sortOrder || 0,
        createdAt: doc.createdAt.toISOString(),
        id: doc._id.toString(),
      });

      return {
        edges: pageDocs.map((doc) => ({
          cursor: encodeCursor(cursorFor(doc)),
          node: serializeProduct(doc),
        })),
        pageInfo: {
          endCursor: pageDocs.length
            ? encodeCursor(cursorFor(pageDocs[pageDocs.length - 1]))
            : null,
          hasNextPage,
        },
      };
    },

    async product(_parent, { id }) {
      await connectToDatabase();
      const doc = await Product.findById(id).lean();
      if (!doc) return null;
      return serializeProduct(doc);
    },

    async similarProducts(_parent, { productId }) {
      await connectToDatabase();
      const current = await Product.findById(productId).lean();
      if (!current) return [];

      const docs = await Product.find({
        category: current.category,
        _id: { $ne: current._id },
      })
        .sort({ discountPercent: -1, createdAt: -1 })
        .limit(8)
        .lean();

      return docs.map(serializeProduct);
    },

   
    async adminProductList() {
      await connectToDatabase();
      const docs = await Product.find({})
        .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
        .lean();
      return docs.map(serializeProduct);
    },

 
    async recommendedProducts(_parent, { guestId, count = 5 }) {
      await connectToDatabase();

      const fallback = async () => {
        const docs = await Product.find({})
          .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
          .limit(count)
          .lean();
        return {
          title: "New arrivals for you",
          reason: "new_arrival",
          products: docs.map(serializeProduct),
        };
      };

      if (!guestId) return fallback();

      const recentViews = await Interaction.find({ guestId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      if (recentViews.length === 0) return fallback();

      
      const scoreByCategory = {};
      const viewCountByProduct = {};
      recentViews.forEach((view, idx) => {
        const recencyBonus = (recentViews.length - idx) / recentViews.length / 100; // max +0.01, tie-break only
        scoreByCategory[view.category] =
          (scoreByCategory[view.category] || 0) + 1 + recencyBonus;

        const pid = view.productId.toString();
        viewCountByProduct[pid] = (viewCountByProduct[pid] || 0) + 1;
      });

      const sortedCategories = Object.entries(scoreByCategory).sort(
        (a, b) => b[1] - a[1]
      );

      const topCategory = sortedCategories[0][0];
      const secondCategory = sortedCategories[1]?.[0];
      const isCloseTie =
        secondCategory &&
        scoreByCategory[secondCategory] / scoreByCategory[topCategory] > 0.7;

      const dominantBrands = [
        ...new Set(
          recentViews
            .filter((v) => v.category === topCategory && v.brand)
            .map((v) => v.brand)
        ),
      ];

      const categories = isCloseTie
        ? [topCategory, secondCategory]
        : [topCategory];

   
      const categoryProducts = await Product.find({
        category: { $in: categories },
      }).lean();

      categoryProducts.sort((a, b) => {
        const aViews = viewCountByProduct[a._id.toString()] || 0;
        const bViews = viewCountByProduct[b._id.toString()] || 0;
        if (bViews !== aViews) return bViews - aViews; // more-viewed product first
        if (b.discountPercent !== a.discountPercent)
          return b.discountPercent - a.discountPercent;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      const candidates = categoryProducts.slice(0, count);

      if (candidates.length === 0) return fallback();

   
      let finalProducts = candidates;
      if (finalProducts.length < count) {
        const excludeIds = finalProducts.map((p) => p._id);
        const fillers = await Product.find({ _id: { $nin: excludeIds } })
          .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
          .limit(count - finalProducts.length)
          .lean();
        finalProducts = [...finalProducts, ...fillers];
      }

      const hasDiscount = candidates.some((p) => p.discountPercent >= 30);
      const hasSameBrandNewArrival = candidates.some(
        (p) =>
          dominantBrands.includes(p.brand) &&
          Date.now() - new Date(p.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30
      );

      let title;
      let reason;
      if (isCloseTie) {
        title = "Picked for you";
        reason = "mixed_interest";
      } else if (hasDiscount) {
        title = `Deals on ${topCategory} for you`;
        reason = "discount";
      } else if (hasSameBrandNewArrival) {
        title = `New from brands you like`;
        reason = "same_brand_new";
      } else {
        title = `More ${topCategory} you might like`;
        reason = "category_match";
      }

      return {
        title,
        reason,
        products: finalProducts.map(serializeProduct),
      };
    },
  },

  Mutation: {
    async addProduct(_parent, { input }) {
      await connectToDatabase();
      const lowest = await Product.findOne({}).sort({ sortOrder: 1 }).lean();
      const nextSortOrder = lowest ? lowest.sortOrder - 1 : 0;
      const doc = await Product.create({
        ...input,
        category: input.category.toLowerCase(),
        discountPercent: input.discountPercent || 0,
        inStock: input.inStock ?? true,
        stockCount: input.stockCount ?? 0,
        sortOrder: nextSortOrder,
      });
      return serializeProduct(doc);
    },

    async updateProduct(_parent, { id, input }) {
      await connectToDatabase();
      const doc = await Product.findByIdAndUpdate(
        id,
        { ...input, category: input.category.toLowerCase() },
        { new: true }
      );
      if (!doc) throw new Error("Product not found");
      return serializeProduct(doc);
    },

    async deleteProduct(_parent, { id }) {
      await connectToDatabase();
      const res = await Product.findByIdAndDelete(id);
      return !!res;
    },

    async trackView(_parent, { guestId, productId }) {
      await connectToDatabase();
      const product = await Product.findById(productId).lean();
      if (!product) return false;

      await Interaction.create({
        guestId,
        productId,
        category: product.category,
        brand: product.brand,
        action: "viewed",
      });
      return true;
    },

   
    async moveProduct(_parent, { id, direction }) {
      await connectToDatabase();

      const docs = await Product.find({})
        .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
        .lean();

      const index = docs.findIndex((d) => d._id.toString() === id);
      if (index === -1) return false;

      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= docs.length) return false;

      [docs[index], docs[targetIndex]] = [docs[targetIndex], docs[index]];

      await Promise.all(
        docs.map((doc, i) =>
          Product.updateOne({ _id: doc._id }, { sortOrder: i })
        )
      );

      return true;
    },

   
    async setProductPosition(_parent, { id, position }) {
      await connectToDatabase();

      const docs = await Product.find({})
        .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
        .lean();

      const index = docs.findIndex((d) => d._id.toString() === id);
      if (index === -1) return false;

      const [moved] = docs.splice(index, 1);
      
      const targetIndex = Math.max(0, Math.min(position - 1, docs.length));
      docs.splice(targetIndex, 0, moved);

      await Promise.all(
        docs.map((doc, i) =>
          Product.updateOne({ _id: doc._id }, { sortOrder: i })
        )
      );

      return true;
    },

    async toggleFeatured(_parent, { id, featured }) {
      await connectToDatabase();
      const doc = await Product.findByIdAndUpdate(
        id,
        { featured },
        { new: true }
      );
      if (!doc) return false;
      return true;
    },
  },
};
