# Recommendation Engine — Personalized Storefront, No Login Required

A Next.js e-commerce storefront where the homepage personalizes itself based on real browsing behavior — no account, no login, just a single anonymous cookie. Built to solve a specific gap: most personalization only kicks in *after* someone creates an account, but that misses the first-time, anonymous visit — which is most of a site's traffic, and exactly when it matters most.

**Live Demo:** [recommendation-engine-sand.vercel.app](https://recommendation-engine-sand.vercel.app/)

**Portfolio Writeup:** [sureshcodes.vercel.app/recommendation-engine](https://sureshcodes.vercel.app/recommendation-engine)

**Full Technical Writeup:** [dev.to/sureshcodes](https://dev.to/sureshcodes/i-built-a-recommendation-engine-that-suggests-products-to-users-no-login-needed-48ol)

---

## What It Does

- Shows a personalized "Recommended for you" strip that adapts to real browsing behavior
- First-time visitors see admin-curated default picks instead of an empty homepage
- Recognizes returning visitors with zero login — just a cookie
- Ranks by how *often* a category or product is viewed, not just the last click
- Falls back gracefully — if only 2 products in a category were viewed, the row is padded with featured picks instead of showing empty cards
- Full admin panel: add/edit products, reorder by typing a position number, star specific products as guaranteed default picks
- Cursor-based pagination on the main product grid ("Load more," no page numbers)
- A dummy cart (localStorage-backed) so the flow feels complete end to end

---

## Tech Stack

**Frontend:** Next.js 14 (App Router), Tailwind CSS
**API layer:** GraphQL via Apollo Server, mounted as a Next.js route handler
**Database:** MongoDB + Mongoose
**Anonymous recognition:** a single guest cookie set in Next.js middleware

---

## How It Works

### 1. Recognizing a visitor without asking them to log in

Middleware runs before every request and drops a random UUID into a cookie if one doesn't already exist. No user table, no password, no session store — just an ID sitting in the browser for a year (`httpOnly: false` deliberately, since client components need to read it to attach it to GraphQL calls).

### 2. Logging what people actually look at

Every product page load fires a `trackView` mutation from a side-effect-only client component. Each view writes one row to a separate `interactions` collection — it never touches the `products` collection directly, which keeps personalization data cleanly separated from the product catalog itself.

### 3. Turning that log into a recommendation

The scoring model went through a real revision: the first version weighted the *most recent* view the heaviest, but in practice one stray click (e.g. glancing at a laptop while mainly browsing phones) could flip the entire homepage. The fix was to make **frequency the primary signal, with recency only breaking ties** — so a single click can't override a real, repeated pattern of interest. Within the winning category, individual products are then re-ranked by view count, then discount, then recency.

If a visitor has no history at all, the system falls back to an admin-curated "default" row instead of showing nothing.

### 4. Giving admins real control, not just automation

- A **position number** per product — type a number, it jumps there, controlling default order everywhere
- A **featured star** — guarantees a product appears for first-time visitors, independent of position

Every reorder fully resequences the whole collection rather than patching two records — simpler to reason about, and it self-heals any products that never had an explicit order set.

---

## Bugs Hit Along the Way

- **Pagination repeating products:** once manual ordering was added, the sort became 3 fields deep (`sortOrder`, `createdAt`, `_id`), but "Load more" was only tracking `_id` — so page 2 could re-show items from page 1. Fixed by encoding all 3 sort values into the pagination cursor itself.
- **Schema/resolver drift:** GraphQL allows defining a resolver for a field that doesn't exist in the schema, and fails loudly at server startup rather than at build time — schema and resolver changes now always ship in the same commit.
- **Recency dominating frequency:** the scoring bug above wasn't obvious from reading the code — it only showed up after actually using the product for a day.

---

## Why Interactions Are Logged Separately (Not Bolted Onto Products)

A simpler approach would be a `viewCount` field directly on each product. That was rejected because:
- It loses *who* viewed it and *when* — the entire input personalization depends on
- It can't distinguish "5 different people viewed this once" from "1 person viewed it 5 times" — very different signals for ranking

---

## Project Structure

```
app/
  page.js                 → home page
  product/[id]/page.js    → product detail page (tracks the view)
  admin/page.js            → admin product table
  admin/login/page.js      → admin password gate
  api/graphql/route.js     → GraphQL endpoint
  api/admin-login/route.js → admin auth check
components/
  Header.jsx, Footer.jsx
  ProductCard.jsx, ProductGrid.jsx, RecommendationStrip.jsx
  AdminProductForm.jsx
lib/
  mongodb.js               → DB connection
  models/Product.js, Interaction.js
  graphql/typeDefs.js, resolvers.js
  cursor.js                → cursor pagination helpers
  gqlFetch.js               → client-side GraphQL fetch helper
middleware.js               → sets guestId cookie + protects /admin
```

---

## Running Locally

**1. Install dependencies**
```bash
npm install
```

**2. Set up MongoDB**

Either create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas), or run locally with Docker:
```bash
docker run -d -p 27017:27017 --name shop-mongo mongo
```

**3. Configure environment variables**
```bash
cp .env.local.example .env.local
```
Then fill in:
- `MONGODB_URI` — your MongoDB connection string
- `ADMIN_PASSWORD` — password for accessing `/admin`
- `ADMIN_SECRET` — a long random string (signs the admin session cookie)

**4. Run the dev server**
```bash
npm run dev
```
- `http://localhost:3000` — the storefront
- `http://localhost:3000/admin` — admin panel (password-gated)

**5. Try it out**

Go to `/admin` → "Add product" → fill in name, category, price, image URL, discount %, stock. Then visit the homepage, click into a couple of products, and go back — the top strip should already reflect what you looked at.

---

## Deploying

Works well on Vercel — set the same three environment variables in the project settings. MongoDB Atlas works from anywhere, so no extra config is needed there.

---

## Links

- **Live Demo:** [recommendation-engine-sand.vercel.app](https://recommendation-engine-sand.vercel.app/)
- **Full technical writeup (dev.to):** [How I built this, including the bugs](https://dev.to/sureshcodes/i-built-a-recommendation-engine-that-suggests-products-to-users-no-login-needed-48ol)
- **Portfolio:** [sureshcodes.vercel.app](https://sureshcodes.vercel.app)
- **LinkedIn:** [linkedin.com/in/sureshm2002](https://www.linkedin.com/in/sureshm2002)
