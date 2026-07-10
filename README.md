# Shop — recommendation-based storefront

Next.js 14 + GraphQL (Apollo Server) + MongoDB (Mongoose). No login/signup
for shoppers — returning visitors are recognized via an anonymous cookie.

## 1. Install Node.js

You need Node.js 18.18+ or 20+. Check with:
```
node -v
```
If you don't have it, download from https://nodejs.org (LTS version).

## 2. Install project dependencies

From inside this folder, run:
```
npm install
```
This installs everything already listed in `package.json`:
- `next`, `react`, `react-dom` — the framework
- `@apollo/server`, `@as-integrations/next`, `graphql`, `graphql-tag` — GraphQL server
- `mongoose` — MongoDB
- `uuid` — generates the guest cookie ID
- `tailwindcss`, `postcss`, `autoprefixer` — styling (dev dependencies)

You don't need to `npm install tailwindcss` separately — it's already in
`package.json`. If you ever add a new package yourself, the command is:
```
npm install <package-name>
```

## 3. Set up MongoDB

Easiest option: create a free cluster at https://www.mongodb.com/cloud/atlas,
then copy your connection string (looks like
`mongodb+srv://user:pass@cluster0.mongodb.net/shopdb`).

Or run MongoDB locally with Docker:
```
docker run -d -p 27017:27017 --name shop-mongo mongo
```
then your URI is `mongodb://localhost:27017/shopdb`.

## 4. Configure environment variables

Copy the example file:
```
cp .env.local.example .env.local
```
Then edit `.env.local` and fill in:
- `MONGODB_URI` — your connection string from step 3
- `ADMIN_PASSWORD` — the password you'll type to access `/admin`
- `ADMIN_SECRET` — any long random string (used to sign the admin session cookie)

## 5. Run the dev server

```
npm run dev
```
Visit:
- http://localhost:3000 — the storefront (home page)
- http://localhost:3000/admin — admin panel (will ask for `ADMIN_PASSWORD` first)

## 6. Add your first products

Go to `/admin` → "Add product" → fill in name, category (e.g. `shoe`,
`tshirt`, `shirt`, `women-dress`), price, image URL, discount %, stock.
They'll immediately show up on the home page.

## How the recommendation logic works

- Every visitor gets a `guestId` cookie on first visit (see `middleware.js`) —
  no login required.
- Every time someone opens a product page, a `trackView` mutation logs an
  "interaction" (`lib/models/Interaction.js`) tied to that `guestId`.
- On the home page, `recommendedProducts` (in `lib/graphql/resolvers.js`)
  looks at the guest's last 20 views, weights recent ones more heavily,
  finds the dominant category, and returns a titled row:
  - No history → "New arrivals for you"
  - Discounted items in their top category → "Deals on {category} for you"
  - Same-brand new arrival → "New from brands you like"
  - Two categories close in interest → "Picked for you"
  - Otherwise → "More {category} you might like"

## Deploying

Works well on Vercel (`vercel.com`) — just set the same three environment
variables in the Vercel project settings. MongoDB Atlas works from anywhere,
so no extra config needed there.

## Project structure

```
app/
  page.js                 -> home page
  product/[id]/page.js    -> product detail page (tracks the view)
  admin/page.js           -> admin product table
  admin/login/page.js     -> admin password gate
  api/graphql/route.js    -> GraphQL endpoint
  api/admin-login/route.js-> admin auth check
components/
  Header.jsx, Footer.jsx
  ProductCard.jsx, ProductGrid.jsx, RecommendationStrip.jsx
  AdminProductForm.jsx
lib/
  mongodb.js              -> DB connection
  models/Product.js, Interaction.js
  graphql/typeDefs.js, resolvers.js
  cursor.js               -> cursor pagination helpers
  gqlFetch.js             -> client-side GraphQL fetch helper
middleware.js             -> sets guestId cookie + protects /admin
```
