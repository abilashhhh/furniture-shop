// Demo data for the 3D showcase and product comments. Kept free of side effects so it can be
// imported without running the seed. Models are free CC0 models from polyhaven.com; the product
// photos were rendered from the same models.
import type { SeedProduct } from "./seed";

const R = (slug: string) => [`/images/products/3d/${slug}-1.jpg`, `/images/products/3d/${slug}-2.jpg`];

export const modelledProducts: SeedProduct[] = [
  {
    name: "Mid-century Lounge Chair",
    category: "chairs",
    price: 38500,
    comparePrice: 42000,
    stock: 6,
    material: "Walnut",
    finish: "Walnut shell, cognac leather",
    dimensions: "80 × 84 × 112 cm",
    warranty: "5 years",
    images: R("mid-century-lounge-chair"),
    modelUrl: "/models/mid-century-lounge-chair.glb",
    featured: true,
    description:
      "A swivel lounger with a moulded walnut shell and deep, stitched cognac leather cushions. Turn it around in 3D to see how the shell wraps around you.",
  },
  {
    name: "Kerala Heritage Rocking Chair",
    category: "chairs",
    price: 24500,
    stock: 5,
    material: "Teak",
    finish: "Dark teak polish",
    dimensions: "62 × 92 × 105 cm",
    warranty: "10 years",
    images: R("kerala-heritage-rocking-chair"),
    modelUrl: "/models/rockingchair.glb",
    featured: true,
    description:
      "A spindle-back rocking chair turned from seasoned teak, with a wide contoured seat and long, smooth rockers — made for slow evenings on the verandah.",
  },
  {
    name: "Rosewood Yoke-back Armchair",
    category: "chairs",
    price: 32000,
    stock: 3,
    material: "Rosewood",
    finish: "Hand-rubbed rosewood",
    dimensions: "60 × 48 × 118 cm",
    warranty: "10 years",
    images: R("rosewood-yoke-back-armchair"),
    modelUrl: "/models/chinese-armchair.glb",
    featured: true,
    description:
      "A tall yoke-back armchair in solid rosewood with a carved back splat and a framed seat panel. A heritage piece for studies and entrance halls.",
  },
  {
    name: "Pedestal Round Dining Table",
    category: "dining",
    price: 36500,
    stock: 4,
    material: "Sheesham",
    finish: "Mahogany stain",
    dimensions: "Ø 110 × 76 cm",
    warranty: "7 years",
    images: R("pedestal-round-dining-table"),
    modelUrl: "/models/round-wooden-table.glb",
    featured: true,
    description:
      "A round four-seater on a turned bobbin pedestal and three curved feet. With no corner legs, chairs slide in easily and everyone gets elbow room.",
  },
  {
    name: "Heritage Crockery Cabinet",
    category: "storage",
    price: 92000,
    stock: 2,
    material: "Teak",
    finish: "Antique teak, glass doors",
    dimensions: "150 × 45 × 200 cm",
    warranty: "10 years",
    images: R("heritage-crockery-cabinet"),
    modelUrl: "/models/vintage-cabinet.glb",
    description:
      "A carved two-part crockery cabinet with an arched crown, glass-fronted display shelves and four panelled cupboards below. Brass knobs throughout.",
  },
  {
    name: "Slatted Media Console",
    category: "storage",
    price: 44000,
    stock: 5,
    material: "Mango Wood",
    finish: "Fluted mango wood, powder-coated legs",
    dimensions: "180 × 40 × 55 cm",
    warranty: "7 years",
    images: R("slatted-media-console"),
    modelUrl: "/models/modern-wooden-cabinet.glb",
    description:
      "A long, low media console with fluted sliding doors in mango wood on slim steel legs. Room for a set-top box, speakers and a stack of books.",
  },
];

// Sample customer questions, some already answered by the shop: [customer index, product slug, days ago, question, reply]
export const sampleComments: [number, string, number, string, string | null][] = [
  [1, "kerala-heritage-rocking-chair", 6, "Is the seat comfortable for long hours? Can you add a cushion?", "Yes! We make a matching 2-inch seat cushion in cotton or linen for ₹1,800. Just mention it in your delivery notes."],
  [2, "kochi-leather-3-seater", 5, "What is the seat depth? Our living room is quite small.", "The seat is 58 cm deep and the sofa is 92 cm front to back. We can also make it 10 cm shallower as a custom order."],
  [0, "pedestal-round-dining-table", 3, "Can this table be made in natural teak instead of the dark stain?", "Absolutely — natural teak adds about 3 weeks. Send us a message from the Custom orders page and we'll share a quote."],
  [3, "malabar-6-seater-dining-set", 1, "Do you deliver to Kozhikode, and is assembly included?", null],
  [1, "mid-century-lounge-chair", 0, "Does the chair swivel a full 360 degrees?", null],
];
