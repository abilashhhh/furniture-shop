# Meachery Furnitures

An online store and admin panel for Meachery Furnitures, a shop selling solid wood furniture. Customers browse and order furniture. The shop team manages products, orders and enquiries from `/admin`.

Built with Next.js 15 (App Router), React 19, Tailwind CSS 4, Prisma, SQLite and three.js (via React Three Fiber).

## Quick start

```bash
npm install          # also generates the Prisma client
npm run setup        # creates prisma/dev.db and loads demo data
npm run dev          # http://localhost:3000
```

After pulling an update that changes `prisma/schema.prisma`, run `npm run db:push`. It adds the new tables and keeps your data.

### Demo accounts

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Admin    | `admin@meachery.com`   | `admin123`    |
| Customer | `customer@example.com` | `customer123` |

Change the admin password before going live. Sign in, open **My account → Change password**.

## What's included

**Storefront**
- Four languages: English, Malayalam (മലയാളം), Tamil (தமிழ்) and Hindi (हिन्दी). Customers switch from the header, the phone menu or the footer, and the choice is remembered. First-time visitors get their browser's language if it's one of these.
- Interactive 3D: a furniture showcase on the home page (drag to rotate, try different wood finishes), a 3D "know your wood" sample explorer, and a **View in 3D** viewer on products that have a 3D model
- Product comments: signed-in customers ask questions on any product, and the shop's replies appear underneath. Customers also see their comments and replies in **My account**.
- Home page with categories, featured pieces, a wood guide and a custom-order section
- Shop with search, category, wood, price and stock filters, sorting and pagination
- Product pages with an image gallery, specs, stock status and related pieces
- Cart (kept in the browser), checkout with cash on delivery, UPI on delivery or pay at the showroom
- Customer accounts: order history, order tracking, cancelling pending orders, wishlist, profile and password
- Contact and custom-order form, and an About page

**Admin (`/admin`)**
- Dashboard: revenue, orders, customers, low stock, a 14-day revenue chart and the order pipeline
- Billing: GST invoices for showroom sales (see [Billing](#billing))
- Orders: filter by status, search, see each order's details, move it Pending → Confirmed → Out for delivery → Delivered, or cancel it (cancelling puts the stock back)
- Products: create, edit, hide, feature and delete products, with image upload and reordering. Each product can also have an optional 3D model (`.glb`).
- Comments: reply to customer questions (Needs reply, Replied and Hidden tabs), edit replies, hide comments from the store, or delete them. The sidebar shows how many are waiting.
- Categories: create, edit and delete categories, each with a cover image
- Customers: see what each customer has spent and grant or revoke admin access
- Enquiries: read messages from the contact form, reply and mark them resolved

## Billing

Showroom sales are billed at **Admin → Billing**. The shop is assumed to have a regular GST registration, and prices include GST.

- **Settings first:** enter the legal name, GSTIN and address in **Billing → Settings**, and set HSN codes for the products. To try it without the real GSTIN, use the made-up `32AAAAA0000A1ZB`, and don't give those bills to customers.
- **New bill:** products or custom items, discount, delivery charge, customer, and one or more payments. CGST and SGST are used within the shop's state, and IGST for other states.
- **Issued bills can't be edited or deleted.** Numbers run without gaps and restart each April. Credit notes for returns and mistakes aren't built yet.
- **Print or PDF:** the print button opens the browser's print window, where **Save as PDF** makes the file.
- **Payments** can be added later and voided if entered by mistake.
- **Stock:** showroom sales, online orders, cancellations and staff changes are listed under **Stock history** on each product.
- The arithmetic is in `src/lib/billing/gst.ts` and the bill rules in `src/lib/billing/invoices.ts`. `npm test` checks both against a temporary database.
- `npm run db:reset` deletes everything, including bills. Never run it on the shop's real database.

## Languages

- The translations live in `src/i18n/dictionaries/` (`en.ts`, `ml.ts`, `ta.ts`, `hi.ts`). TypeScript won't build if a language is missing a string.
- The Malayalam, Tamil and Hindi text was written by an AI. **Have a native speaker review it before launch.**
- Product names, descriptions, finishes and dimensions are shown as entered in the admin panel, so they stay in English unless you type them in another language. Built-in category names and order statuses are translated.
- The admin panel is English-only.

## 3D models

- To add one, open a product in the admin panel, go to **3D model**, and upload a `.glb` file (up to 25 MB). A **View in 3D** button then appears on that product's page, and featured products with models appear in the home page showcase.
- Keep models small (1–3 MB) for phones. [glTF-Transform](https://gltf-transform.dev) can shrink them: `npx @gltf-transform/cli optimize in.glb out.glb --texture-compress webp --texture-size 1024`.
- The finish switcher on the home page only recolours models listed in `WOOD_ONLY_MODELS` in `src/lib/config.ts`. Pieces with fabric or leather keep their original colours.
- The six demo models and the wood textures are free CC0 assets from [Poly Haven](https://polyhaven.com). Their product photos were rendered from the same models.

## Customising

- **Shop details** (phone, WhatsApp, email, address, hours): `src/lib/config.ts`. These are placeholders, so update them first.
- **Delivery fee and free-delivery threshold**: `FREE_SHIPPING_THRESHOLD` and `SHIPPING_FEE` in the same file
- **Colours and fonts**: the theme tokens at the top of `src/app/globals.css`
- **Demo catalogue**: `prisma/seed.ts`. Run `npm run db:reset` to wipe the database and reseed it.

## Project layout

```
prisma/            schema.prisma (data model), seed.ts (demo data)
src/actions/       server actions: auth, store (checkout, wishlist, profile, enquiries), admin, billing
src/app/(store)/   public storefront pages
src/app/(auth)/    login and register
src/app/admin/     admin panel
src/app/api/upload image upload endpoint (admins only)
src/app/uploads/   serves uploaded images
src/components/    UI components (store/, admin/, ui/)
src/components/three/  3D scenes (lazy-loaded): hero showcase, wood explorer, product viewer
src/i18n/          language config, dictionaries and translation helpers
src/lib/           config, auth/session, db client, helpers
src/middleware.ts  route protection for /admin, /account, /checkout and /wishlist
public/models/     3D models (.glb) for the demo products
uploads/           images and 3D models uploaded from the admin panel (not in git)
```

## Security notes

- Passwords are hashed with bcrypt. Sessions are signed JWTs stored in an httpOnly cookie.
- Every admin page, action and the upload endpoint re-checks the user's role in the database, so the middleware is not the only guard.
- At checkout, prices and stock are re-read on the server. Stock is reduced inside a transaction, so two orders can't both buy the last unit.
- Set a strong `AUTH_SECRET` in production (`openssl rand -base64 32`). The app won't start without one in production.

## Deploying

```bash
npm run build
npm start
```

SQLite and the `uploads/` folder are files on disk, so host the app somewhere with a persistent disk, such as a VPS, Railway or Render with a volume. To run on serverless hosting such as Vercel, move the database to Postgres (change `provider` in `schema.prisma`) and store images in object storage such as S3 or Cloudinary.

Online payments aren't built in yet. A payment gateway such as Razorpay can be added to the checkout action later.
