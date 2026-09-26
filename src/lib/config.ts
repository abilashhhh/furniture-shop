// Shop-wide settings. Edit these to match the real shop details.
export const SHOP = {
  name: "Meachery Furnitures",
  shortName: "Meachery",
  tagline: "Solid wood furniture, made to last generations.",
  phone: "+91 98470 00000",
  whatsapp: "919847000000",
  email: "hello@meacheryfurnitures.com",
  address: "Meachery Furnitures, Main Road, Kerala, India",
  hours: "Mon – Sat · 9:30 am – 7:30 pm",
};

// 3D models made entirely of wood, so the home page can recolour them with different finishes.
// Models with fabric or leather (and any new uploads) keep their original colours.
export const WOOD_ONLY_MODELS = new Set([
  "/models/rockingchair.glb",
  "/models/chinese-armchair.glb",
  "/models/round-wooden-table.glb",
  "/models/vintage-cabinet.glb",
  "/models/modern-wooden-cabinet.glb",
]);

export const FREE_SHIPPING_THRESHOLD = 25000;
export const SHIPPING_FEE = 1500;

export function shippingFor(subtotal: number) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_METHODS = [
  { value: "COD", label: "Cash on delivery", hint: "Pay in cash when your furniture arrives." },
  { value: "UPI", label: "UPI on delivery", hint: "Scan and pay with any UPI app at delivery." },
  { value: "PICKUP", label: "Pay at showroom", hint: "Collect and pay at our showroom." },
] as const;

export const PAYMENT_LABEL: Record<string, string> = Object.fromEntries(
  PAYMENT_METHODS.map((m) => [m.value, m.label]),
);

export const MATERIALS = [
  "Teak",
  "Rosewood",
  "Sheesham",
  "Mango Wood",
  "Acacia",
  "Oak",
  "Walnut",
  "Ash",
  "Rubberwood",
];

export const ENQUIRY_TOPICS = ["Custom furniture", "Product question", "Showroom visit", "Delivery & orders", "Other"];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;
