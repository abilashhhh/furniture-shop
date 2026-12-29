import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { modelledProducts, sampleComments } from "./demo-3d";

const db = new PrismaClient();

const P = (file: string) => `/images/products/${file}.jpg`;
const S = (file: string) => `/images/scenes/${file}.jpg`;

const categories = [
  { name: "Beds", slug: "beds", image: S("bedroom"), description: "Solid wood beds and frames for restful nights." },
  { name: "Sofas", slug: "sofas", image: S("living"), description: "Deep, comfortable seating on hardwood frames." },
  { name: "Chairs", slug: "chairs", image: P("chair-marigold"), description: "Dining chairs, armchairs, loungers and stools." },
  { name: "Dining", slug: "dining", image: P("dining-malabar"), description: "Dining tables and sets for everyday gatherings." },
  { name: "Tables", slug: "tables", image: P("table-writer"), description: "Coffee tables, consoles, desks and side tables." },
  { name: "Storage", slug: "storage", image: P("storage-library"), description: "Wardrobes, shelves, sideboards and cabinets." },
];

export type SeedProduct = {
  name: string;
  category: string;
  price: number;
  comparePrice?: number;
  stock: number;
  material: string;
  finish?: string;
  dimensions?: string;
  warranty?: string;
  images: string[];
  modelUrl?: string;
  featured?: boolean;
  description: string;
};

const products: SeedProduct[] = [
  // Beds
  {
    name: "Kaya Teak Platform Bed",
    category: "beds",
    price: 48500,
    comparePrice: 56000,
    stock: 6,
    material: "Teak",
    finish: "Natural oil",
    dimensions: "King · 213 × 190 × 30 cm",
    warranty: "10 years",
    images: [P("bed-kaya"), S("bedroom-2")],
    featured: true,
    description:
      "A low, grounded platform bed in seasoned Kerala teak. Wide slatted base keeps the mattress breathing, while the thick solid-wood rails are finished with a natural oil that deepens in colour over the years.",
  },
  {
    name: "Regal Tufted King Bed",
    category: "beds",
    price: 72000,
    stock: 3,
    material: "Rosewood",
    finish: "Ivory linen upholstery",
    dimensions: "King · 215 × 195 × 140 cm",
    warranty: "10 years",
    images: [P("bed-regal"), S("bedroom-3")],
    featured: true,
    description:
      "A statement bed with a deep-buttoned linen headboard on a rosewood frame. Hand-tufted in our workshop and built on hidden solid-wood rails for years of quiet, creak-free sleep.",
  },
  {
    name: "Nila Queen Bed",
    category: "beds",
    price: 39900,
    stock: 8,
    material: "Sheesham",
    finish: "Walnut stain",
    dimensions: "Queen · 208 × 165 × 95 cm",
    warranty: "7 years",
    images: [P("bed-nila")],
    description:
      "Clean lines and a gently raised headboard make the Nila an easy fit for modern bedrooms. Sheesham wood with a warm walnut stain and a sturdy centre support rail.",
  },
  {
    name: "Aria Channel Bed",
    category: "beds",
    price: 64500,
    stock: 2,
    material: "Rubberwood",
    finish: "Dove grey velvet",
    dimensions: "King · 214 × 196 × 130 cm",
    warranty: "5 years",
    images: [P("bed-aria")],
    description:
      "Plush vertical channel tufting wraps a rubberwood frame for a soft, hotel-like feel. Removable velvet covers make cleaning simple.",
  },
  {
    name: "Harbor Panel Bed",
    category: "beds",
    price: 54000,
    stock: 5,
    material: "Oak",
    finish: "Smoked oak",
    dimensions: "Queen · 210 × 170 × 120 cm",
    warranty: "10 years",
    images: [P("bed-harbor")],
    description:
      "A tall panelled headboard in smoked oak brings calm structure to the bedroom. Pairs beautifully with our Loom nightstand.",
  },

  // Sofas
  {
    name: "Kochi Leather 3-Seater",
    category: "sofas",
    price: 89000,
    comparePrice: 99000,
    stock: 4,
    material: "Teak",
    finish: "Tan top-grain leather",
    dimensions: "220 × 92 × 84 cm",
    warranty: "10 years on frame",
    images: [P("sofa-kochi")],
    featured: true,
    description:
      "Our best-loved sofa. Top-grain tan leather that softens with age, on a kiln-dried teak frame with tapered solid-wood legs. Pocket-sprung cushions hold their shape for years.",
  },
  {
    name: "Sunset Leather Sofa",
    category: "sofas",
    price: 76500,
    stock: 3,
    material: "Acacia",
    finish: "Burnt orange leather",
    dimensions: "210 × 95 × 78 cm",
    warranty: "7 years on frame",
    images: [P("sofa-sunset")],
    description:
      "A low-slung, generous sofa in a rich burnt-orange leather. Slim metal-capped legs and an acacia frame keep the silhouette light.",
  },
  {
    name: "Emerald Velvet Sofa",
    category: "sofas",
    price: 58900,
    stock: 7,
    material: "Rubberwood",
    finish: "Emerald velvet",
    dimensions: "205 × 88 × 80 cm",
    warranty: "5 years on frame",
    images: [P("sofa-emerald")],
    featured: true,
    description:
      "Mid-century lines in a deep emerald velvet, with bolster cushions and walnut-finished legs. A colourful anchor for any living room.",
  },
  {
    name: "Terracotta Loveseat",
    category: "sofas",
    price: 42000,
    stock: 5,
    material: "Mango Wood",
    finish: "Terracotta weave",
    dimensions: "160 × 86 × 82 cm",
    warranty: "5 years on frame",
    images: [P("sofa-terracotta")],
    description: "A compact two-seater in a textured terracotta weave. Ideal for apartments, reading nooks and bedrooms.",
  },
  {
    name: "Dove Tufted Sofa",
    category: "sofas",
    price: 46500,
    stock: 6,
    material: "Sheesham",
    finish: "Dove grey fabric",
    dimensions: "195 × 90 × 85 cm",
    warranty: "7 years on frame",
    images: [P("sofa-dove"), S("living-3")],
    description: "Button-tufted back cushions and a soft grey weave on a sheesham frame. Classic, comfortable and easy to style.",
  },
  {
    name: "Cloud Comfort Sofa",
    category: "sofas",
    price: 38900,
    stock: 0,
    material: "Rubberwood",
    finish: "Cream leatherette",
    dimensions: "200 × 95 × 88 cm",
    warranty: "5 years on frame",
    images: [P("sofa-cloud")],
    description: "Pillowy, over-stuffed cushions for sinking into after a long day. Wipe-clean cream leatherette.",
  },

  // Chairs
  {
    name: "Heritage Ladder-back Chair",
    category: "chairs",
    price: 8900,
    stock: 24,
    material: "Teak",
    finish: "Honey teak",
    dimensions: "45 × 48 × 92 cm",
    warranty: "5 years",
    images: [P("chair-heritage")],
    featured: true,
    description:
      "A traditional ladder-back dining chair, joined by hand with mortise-and-tenon joints. Honey-toned teak that only gets better with use.",
  },
  {
    name: "Monk Wooden Chair",
    category: "chairs",
    price: 11500,
    stock: 10,
    material: "Walnut",
    finish: "Dark walnut",
    dimensions: "44 × 46 × 88 cm",
    warranty: "5 years",
    images: [P("chair-monk")],
    description: "A sculptural, minimal chair with a slatted back and woven seat. Works as a dining chair or a quiet accent piece.",
  },
  {
    name: "Wing Lounge Chair",
    category: "chairs",
    price: 24900,
    comparePrice: 28500,
    stock: 5,
    material: "Walnut",
    finish: "White shell, walnut base",
    dimensions: "80 × 75 × 72 cm",
    warranty: "5 years",
    images: [P("chair-wing")],
    featured: true,
    description: "A curved, winged shell seat floating on a bent-walnut base. A design icon for reading corners.",
  },
  {
    name: "Marigold Armchair",
    category: "chairs",
    price: 18500,
    stock: 9,
    material: "Oak",
    finish: "Mustard fabric",
    dimensions: "72 × 78 × 84 cm",
    warranty: "5 years",
    images: [P("chair-marigold")],
    description: "A cheerful mustard armchair on splayed oak legs. Compact enough for bedrooms, bold enough for living rooms.",
  },
  {
    name: "Skye Accent Chair",
    category: "chairs",
    price: 16900,
    stock: 7,
    material: "Ash",
    finish: "Powder blue fabric",
    dimensions: "70 × 74 × 80 cm",
    warranty: "5 years",
    images: [P("chair-skye")],
    description: "Soft curves and a powder-blue weave on slim ash legs. A calm, airy accent chair.",
  },
  {
    name: "Nordic Dining Chair",
    category: "chairs",
    price: 7400,
    stock: 30,
    material: "Oak",
    finish: "Grey fabric, natural oak",
    dimensions: "48 × 52 × 86 cm",
    warranty: "3 years",
    images: [P("chair-nordic")],
    description: "Upholstered wingback dining chair with solid oak legs. Comfortable for long dinners.",
  },
  {
    name: "Scandi Side Chair",
    category: "chairs",
    price: 5900,
    stock: 40,
    material: "Rubberwood",
    finish: "Black seat, beech legs",
    dimensions: "48 × 55 × 82 cm",
    warranty: "3 years",
    images: [P("chair-scandi")],
    description: "A moulded seat with a padded cushion on splayed wooden legs. Great value for dining and study tables.",
  },
  {
    name: "Drift Swivel Chair",
    category: "chairs",
    price: 21000,
    stock: 4,
    material: "Oak",
    finish: "Oatmeal fabric",
    dimensions: "68 × 70 × 82 cm",
    warranty: "5 years",
    images: [P("chair-drift")],
    description: "A soft oatmeal lounger on a four-star oak base that swivels smoothly. Perfect for a study or bedroom corner.",
  },
  {
    name: "Ash Counter Stool",
    category: "chairs",
    price: 6200,
    stock: 18,
    material: "Ash",
    finish: "Whitewashed",
    dimensions: "40 × 40 × 65 cm",
    warranty: "3 years",
    images: [P("stool-ash")],
    description: "A light, sturdy counter stool with a footrest ring. Whitewashed ash suits bright kitchens.",
  },
  {
    name: "Onyx Bar Stool",
    category: "chairs",
    price: 5400,
    stock: 2,
    material: "Rubberwood",
    finish: "Black seat, natural legs",
    dimensions: "42 × 44 × 98 cm",
    warranty: "3 years",
    images: [P("stool-onyx")],
    description: "A tall bar stool with a moulded black seat and natural wooden legs with a steel foot ring.",
  },

  // Dining
  {
    name: "Malabar 6-Seater Dining Set",
    category: "dining",
    price: 98000,
    comparePrice: 112000,
    stock: 3,
    material: "Teak",
    finish: "Natural teak",
    dimensions: "Table 180 × 90 × 76 cm",
    warranty: "10 years",
    images: [P("dining-malabar")],
    featured: true,
    description:
      "A solid teak dining table with six matching chairs. Thick plank top, softly rounded edges and a finish that stands up to daily family meals.",
  },
  {
    name: "Rustic Teak 4-Seater Set",
    category: "dining",
    price: 52000,
    stock: 5,
    material: "Teak",
    finish: "Rustic oil",
    dimensions: "Table 120 × 80 × 76 cm",
    warranty: "10 years",
    images: [P("dining-rustic")],
    description: "A compact four-seater in reclaimed-look teak. Right-sized for apartments and breakfast corners.",
  },
  {
    name: "Nordic Dining Set",
    category: "dining",
    price: 44500,
    stock: 6,
    material: "Ash",
    finish: "Natural ash, white chairs",
    dimensions: "Table 140 × 80 × 75 cm",
    warranty: "5 years",
    images: [P("dining-nordic")],
    description: "A light ash table with four white moulded chairs. Bright, simple and easy to live with.",
  },
  {
    name: "Verdant 6-Seater Dining Set",
    category: "dining",
    price: 84000,
    stock: 2,
    material: "Walnut",
    finish: "Walnut, green velvet chairs",
    dimensions: "Table 180 × 95 × 76 cm",
    warranty: "10 years",
    images: [P("dining-verdant")],
    featured: true,
    description: "A walnut table paired with six forest-green velvet chairs. Made for long, slow dinners.",
  },
  {
    name: "Café Round Table Set",
    category: "dining",
    price: 28500,
    stock: 8,
    material: "Oak",
    finish: "White top, oak legs",
    dimensions: "Table Ø 90 × 75 cm",
    warranty: "3 years",
    images: [P("dining-cafe")],
    description: "A round white table with two chairs on oak legs. Ideal for balconies, studios and small kitchens.",
  },

  // Tables
  {
    name: "Mango Wood Console",
    category: "tables",
    price: 22500,
    stock: 7,
    material: "Mango Wood",
    finish: "Light natural",
    dimensions: "140 × 40 × 78 cm",
    warranty: "5 years",
    images: [P("table-console")],
    featured: true,
    description: "A slim three-drawer console in light mango wood on slender steel legs. Perfect for entryways and behind sofas.",
  },
  {
    name: "Studio Trestle Desk",
    category: "tables",
    price: 26000,
    stock: 4,
    material: "Oak",
    finish: "Natural oak",
    dimensions: "160 × 75 × 75 cm",
    warranty: "5 years",
    images: [P("table-trestle")],
    description: "A generous trestle desk with a solid oak top. Knocks down flat for moving.",
  },
  {
    name: "Writer's Desk",
    category: "tables",
    price: 31500,
    stock: 3,
    material: "Walnut",
    finish: "Oiled walnut",
    dimensions: "130 × 60 × 76 cm",
    warranty: "7 years",
    images: [P("table-writer")],
    description: "A mid-century writing desk in oiled walnut with a softly flared edge. Built for focused work.",
  },
  {
    name: "Rustic Side Table",
    category: "tables",
    price: 7900,
    stock: 15,
    material: "Acacia",
    finish: "Rustic natural",
    dimensions: "45 × 35 × 55 cm",
    warranty: "3 years",
    images: [P("table-side")],
    description: "An open-shelf side table in rustic acacia. Room for a lamp on top and books below.",
  },
  {
    name: "Drum Coffee Table",
    category: "tables",
    price: 14500,
    stock: 9,
    material: "Mango Wood",
    finish: "Warm brown",
    dimensions: "Ø 70 × 40 cm",
    warranty: "5 years",
    images: [P("table-drum")],
    description: "A round drum-style coffee table turned from mango wood. Solid, simple and beautifully grained.",
  },
  {
    name: "Home Office Desk",
    category: "tables",
    price: 18900,
    stock: 11,
    material: "Rubberwood",
    finish: "White top, natural frame",
    dimensions: "120 × 60 × 75 cm",
    warranty: "3 years",
    images: [P("table-workdesk")],
    description: "A clean white desk with a lower shelf for your printer or files. Made for work-from-home setups.",
  },

  // Storage
  {
    name: "Teak Heritage Wardrobe",
    category: "storage",
    price: 86000,
    stock: 2,
    material: "Teak",
    finish: "Antique teak",
    dimensions: "100 × 58 × 200 cm",
    warranty: "10 years",
    images: [P("storage-wardrobe")],
    featured: true,
    description:
      "A two-door wardrobe in solid teak inspired by old Kerala almirahs. Hanging space, two shelves and brass-finished handles.",
  },
  {
    name: "Library Wall Bookshelf",
    category: "storage",
    price: 64000,
    stock: 3,
    material: "Oak",
    finish: "Natural oak",
    dimensions: "240 × 35 × 220 cm",
    warranty: "10 years",
    images: [P("storage-library")],
    description: "A floor-to-ceiling grid bookshelf for real book lovers. Made to measure for your wall on request.",
  },
  {
    name: "Cubby Wall Cabinet",
    category: "storage",
    price: 15500,
    stock: 8,
    material: "Acacia",
    finish: "Whitewashed acacia",
    dimensions: "50 × 30 × 150 cm",
    warranty: "5 years",
    images: [P("storage-cubby")],
    description: "A tall open-cubby cabinet for bathrooms, hallways or kids' rooms.",
  },
  {
    name: "Arc Sideboard",
    category: "storage",
    price: 42500,
    stock: 4,
    material: "Mango Wood",
    finish: "Honey mango",
    dimensions: "160 × 45 × 75 cm",
    warranty: "7 years",
    images: [P("storage-sideboard")],
    description: "A long, low sideboard with cane-front doors and open shelving. Ideal as a TV unit or dining buffet.",
  },
  {
    name: "Floating Wall Cabinet",
    category: "storage",
    price: 19800,
    stock: 6,
    material: "Oak",
    finish: "Light oak",
    dimensions: "100 × 45 × 40 cm",
    warranty: "5 years",
    images: [P("storage-floating")],
    description: "A wall-mounted cabinet with a deep drawer and open shelf. Keeps floors clear in bathrooms and bedrooms.",
  },
  {
    name: "Loom Nightstand",
    category: "storage",
    price: 9500,
    stock: 14,
    material: "Ash",
    finish: "White & natural ash",
    dimensions: "45 × 40 × 55 cm",
    warranty: "5 years",
    images: [P("storage-nightstand")],
    description: "A bedside table with a soft-close drawer and an open cubby. Simple, practical and quietly pretty.",
  },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function daysAgo(days: number, hour = 11) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d;
}

async function main() {
  console.log("Clearing existing data…");
  await db.productComment.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.wishlistItem.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();
  await db.enquiry.deleteMany();
  await db.user.deleteMany();

  console.log("Creating users…");
  const admin = await db.user.create({
    data: {
      name: "Shop Admin",
      email: "admin@meachery.com",
      password: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
      phone: "+91 98470 00000",
    },
  });
  const customerPassword = await bcrypt.hash("customer123", 10);
  const customers = await Promise.all(
    [
      { name: "Demo Customer", email: "customer@example.com", phone: "+91 90000 11111" },
      { name: "Anu Varghese", email: "anu@example.com", phone: "+91 90000 22222" },
      { name: "Rahul Menon", email: "rahul@example.com", phone: "+91 90000 33333" },
      { name: "Fathima K", email: "fathima@example.com", phone: "+91 90000 44444" },
    ].map((c, i) => db.user.create({ data: { ...c, password: customerPassword, createdAt: daysAgo(40 - i * 6) } })),
  );

  console.log("Creating categories and products…");
  const categoryIds: Record<string, number> = {};
  for (const [i, c] of categories.entries()) {
    const created = await db.category.create({ data: { ...c, sortOrder: i } });
    categoryIds[c.slug] = created.id;
  }

  const created = [];
  for (const [i, p] of [...products, ...modelledProducts].entries()) {
    const { category, images, ...rest } = p;
    created.push(
      await db.product.create({
        data: {
          ...rest,
          hsnCode: category === "chairs" || category === "sofas" ? "9401" : "9403",
          slug: slugify(p.name),
          images: JSON.stringify(images),
          categoryId: categoryIds[category],
          createdAt: daysAgo(products.length - i + 5),
        },
      }),
    );
  }

  console.log("Creating sample orders…");
  const bySlug = Object.fromEntries(created.map((p) => [p.slug, p]));
  const sampleOrders: { user: number; days: number; status: string; payment: string; items: [string, number][] }[] = [
    { user: 0, days: 1, status: "PENDING", payment: "COD", items: [["heritage-ladder-back-chair", 4], ["rustic-side-table", 1]] },
    { user: 1, days: 1, status: "PENDING", payment: "UPI", items: [["emerald-velvet-sofa", 1]] },
    { user: 2, days: 2, status: "CONFIRMED", payment: "COD", items: [["kaya-teak-platform-bed", 1], ["loom-nightstand", 2]] },
    { user: 3, days: 3, status: "CONFIRMED", payment: "PICKUP", items: [["drum-coffee-table", 1]] },
    { user: 0, days: 4, status: "SHIPPED", payment: "COD", items: [["malabar-6-seater-dining-set", 1]] },
    { user: 1, days: 6, status: "DELIVERED", payment: "UPI", items: [["wing-lounge-chair", 1], ["mango-wood-console", 1]] },
    { user: 2, days: 7, status: "DELIVERED", payment: "COD", items: [["kochi-leather-3-seater", 1]] },
    { user: 3, days: 8, status: "CANCELLED", payment: "COD", items: [["onyx-bar-stool", 2]] },
    { user: 0, days: 9, status: "DELIVERED", payment: "PICKUP", items: [["writers-desk", 1], ["drift-swivel-chair", 1]] },
    { user: 1, days: 11, status: "DELIVERED", payment: "COD", items: [["teak-heritage-wardrobe", 1]] },
    { user: 2, days: 12, status: "DELIVERED", payment: "UPI", items: [["nordic-dining-chair", 6], ["studio-trestle-desk", 1]] },
    { user: 3, days: 13, status: "DELIVERED", payment: "COD", items: [["arc-sideboard", 1]] },
  ];

  for (const o of sampleOrders) {
    const customer = customers[o.user];
    const lines = o.items.map(([slug, quantity]) => {
      const product = bySlug[slug];
      if (!product) throw new Error(`Unknown product ${slug}`);
      return { product, quantity };
    });
    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
    const shippingFee = subtotal >= 25000 ? 0 : 1500;
    await db.order.create({
      data: {
        userId: customer.id,
        status: o.status,
        paymentMethod: o.payment,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        fullName: customer.name,
        phone: customer.phone ?? "",
        addressLine: "12 Temple Road, Near Bus Stand",
        city: "Kottayam",
        state: "Kerala",
        pincode: "686001",
        createdAt: daysAgo(o.days, 10 + (o.days % 7)),
        items: {
          create: lines.map((l) => ({
            productId: l.product.id,
            name: l.product.name,
            image: JSON.parse(l.product.images)[0] ?? null,
            price: l.product.price,
            quantity: l.quantity,
          })),
        },
      },
    });
  }

  console.log("Creating enquiries…");
  await db.enquiry.createMany({
    data: [
      {
        name: "Suresh Nair",
        email: "suresh@example.com",
        phone: "+91 90000 55555",
        topic: "Custom furniture",
        message: "Can you make a 7-foot teak dining table with two benches? Our dining room is 12 × 10 ft.",
        createdAt: daysAgo(0, 9),
      },
      {
        name: "Meera Thomas",
        email: "meera@example.com",
        topic: "Showroom visit",
        message: "Is the Kochi leather sofa available to see at the showroom this Saturday?",
        createdAt: daysAgo(2, 16),
      },
      {
        name: "Arjun P",
        email: "arjun@example.com",
        topic: "Delivery & orders",
        message: "Do you deliver to Thrissur, and is assembly included?",
        status: "RESOLVED",
        createdAt: daysAgo(5, 12),
      },
    ],
  });

  const wishlistFor = customers[0];
  for (const slug of ["regal-tufted-king-bed", "verdant-6-seater-dining-set", "marigold-armchair"]) {
    await db.wishlistItem.create({ data: { userId: wishlistFor.id, productId: bySlug[slug].id } });
  }

  console.log("Adding sample comments…");
  for (const [who, slug, days, body, reply] of sampleComments) {
    const product = bySlug[slug];
    if (!product) continue;
    await db.productComment.create({
      data: {
        productId: product.id,
        userId: customers[who].id,
        body,
        createdAt: daysAgo(days, 10),
        ...(reply && { reply, repliedAt: daysAgo(Math.max(days - 1, 0), 16) }),
      },
    });
  }

  console.log(`Done. Admin: ${admin.email} / admin123 · Customer: customer@example.com / customer123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
