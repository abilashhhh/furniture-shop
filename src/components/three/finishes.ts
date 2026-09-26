// Wood finishes for the 3D showcase. `tint` multiplies the model's wood colour;
// `swatch` paints the picker button. Kept free of three.js so UI code can import it cheaply.
export const FINISHES = {
  natural: { tint: "#ffffff", swatch: "linear-gradient(135deg,#c28b57,#8a5a35)" },
  honey: { tint: "#ffd9a6", swatch: "linear-gradient(135deg,#e2b170,#b98142)" },
  walnut: { tint: "#a07e63", swatch: "linear-gradient(135deg,#7d5a41,#4f3525)" },
  rosewood: { tint: "#b36a5b", swatch: "linear-gradient(135deg,#7c3a2e,#4d1f19)" },
  ebony: { tint: "#5e4d45", swatch: "linear-gradient(135deg,#3b2f2a,#1f1916)" },
} as const;

export type Finish = keyof typeof FINISHES;
