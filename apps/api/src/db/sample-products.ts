import type { products } from "./schema.js";

type Sample = Omit<typeof products.$inferInsert, "image">;

const samples: Sample[] = [
  { slug: "dot-notebook", name: "Dot Notebook", priceCents: 1450, stock: 40, description: "160 dotted pages that lie flat, with a ribbon to keep your place." },
  { slug: "pencil-set", name: "Pencil Set", priceCents: 900, stock: 60, description: "Six cedar pencils, from soft to hard, ready to sharpen." },
  { slug: "desk-lamp", name: "Desk Lamp", priceCents: 4800, stock: 8, description: "A small steel lamp with a warm light and a head that tilts." },
  { slug: "enamel-mug", name: "Enamel Mug", priceCents: 1600, stock: 25, description: "Holds 350 ml of coffee and survives being dropped." },
  { slug: "sticky-notes", name: "Sticky Notes", priceCents: 450, stock: 120, description: "Three pads of 80 notes that stick, peel and stick again." },
  { slug: "paper-scissors", name: "Paper Scissors", priceCents: 1250, stock: 5, description: "Steel blades and wide handles for clean, straight cuts." },
  { slug: "tape-dispenser", name: "Tape Dispenser", priceCents: 1875, stock: 15, description: "Heavy enough to tear tape with one hand. One roll included." },
  { slug: "desk-plant", name: "Desk Plant", priceCents: 2200, stock: 1, description: "A small snake plant in a clay pot. It forgives missed waterings." },
  { slug: "steel-ruler", name: "Steel Ruler", priceCents: 700, stock: 35, description: "30 cm, with engraved marks that do not rub off." },
  { slug: "mini-stapler", name: "Mini Stapler", priceCents: 1100, stock: 0, description: "Fits in a pocket and binds up to 15 sheets." },
  { slug: "desk-clock", name: "Desk Clock", priceCents: 5000, stock: 12, description: "A silent clock with a face you can read across the room." },
  { slug: "paper-clips", name: "Paper Clips", priceCents: 325, stock: 200, description: "A box of 100 coated clips in three colors." },
];

export const sampleProducts = samples.map((product) => ({ ...product, image: `/products/${product.slug}.svg` }));
