# Meachery Furnitures

An online store and admin panel for Meachery Furnitures, a shop selling solid wood furniture. Customers browse and order furniture. The shop team manages products, orders and enquiries from `/admin`.

Built with Next.js 15 (App Router), React 19, Tailwind CSS 4, Prisma and SQLite.

## Quick start

```bash
npm install          # also generates the Prisma client
npm run setup        # creates prisma/dev.db and loads demo data
npm run dev          # http://localhost:3000
```

### Demo accounts

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Admin    | `admin@meachery.com`   | `admin123`    |
| Customer | `customer@example.com` | `customer123` |

Change the admin password before going live. Sign in, open **My account → Change password**.

## What's included

**Storefront**
- Home page with categories, featured pieces, a wood guide and a custom-order section
- Shop with search, category, wood, price and stock filters, sorting and pagination
- Product pages with an image gallery, specs, stock status and related pieces
- Cart (kept in the browser), checkout with cash on delivery, UPI on delivery or pay at the showroom
- Customer accounts: order history, order tracking, cancelling pending orders, wishlist, profile and password
- Contact and custom-order form, and an About page

**Admin (`/admin`)**
- Dashboard: revenue, orders, customers, low stock, a 14-day revenue chart and the order pipeline
- Orders: filter by status, search, see each order's details, move it Pending → Confirmed → Out for delivery → Delivered, or cancel it (cancelling puts the stock back)
- Products: create, edit, hide, feature and delete products, with image upload and reordering
- Categories: create, edit and delete categories, each with a cover image
- Customers: see what each customer has spent and grant or revoke admin access
- Enquiries: read messages from the contact form, reply and mark them resolved

## Customising

- **Shop details** (phone, WhatsApp, email, address, hours): `src/lib/config.ts`. These are placeholders, so update them first.
- **Delivery fee and free-delivery threshold**: `FREE_SHIPPING_THRESHOLD` and `SHIPPING_FEE` in the same file
- **Colours and fonts**: the theme tokens at the top of `src/app/globals.css`
- **Demo catalogue**: `prisma/seed.ts`. Run `npm run db:reset` to wipe the database and reseed it.

## Project layout

```
prisma/            schema.prisma (data model), seed.ts (demo data)
src/actions/       server actions: auth, store (checkout, wishlist, profile, enquiries), admin
src/app/(store)/   public storefront pages
src/app/(auth)/    login and register
src/app/admin/     admin panel
src/app/api/upload image upload endpoint (admins only)
src/app/uploads/   serves uploaded images
src/components/    UI components (store/, admin/, ui/)
src/lib/           config, auth/session, db client, helpers
src/middleware.ts  route protection for /admin, /account, /checkout and /wishlist
uploads/           images uploaded from the admin panel (not in git)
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
