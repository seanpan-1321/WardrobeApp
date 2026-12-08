// Single source of truth for clothing tags.
// Used by AddClothingForm (dropdowns) and, later, by the AI auto-tagging API route,
// so the form and the AI always use exactly the same values.

// Two levels: category -> the clothing types allowed inside it.
// (clothing_type in the database = the subcategory)
export const TAXONOMY = {
  Tops: ["T-Shirt", "Shirt", "Blouse", "Polo", "Tank Top", "Sweater", "Sweatshirt", "Other"],
  Bottoms: ["Jeans", "Pants", "Chinos", "Shorts", "Skirt", "Leggings", "Other"],
  Dresses: ["Casual Dress", "Formal Dress", "Jumpsuit", "Romper", "Other"],
  Outerwear: ["Hoodie", "Cardigan", "Jacket", "Coat", "Blazer", "Vest", "Other"],
  "Suits & Sets": ["Suit", "Matching Set", "Other"],
  Activewear: ["Sports Bra", "Sports Top", "Track Pants", "Sports Shorts", "Other"],
  "Underwear & Socks": ["Bra", "Panties", "Briefs", "Boxers", "Undershirt", "Lingerie", "Socks", "Tights", "Other"],
  Sleepwear: ["Pajamas", "Robe", "Loungewear", "Other"],
  Swimwear: ["Swimsuit", "Bikini", "Swim Trunks", "Other"],
  Traditional: ["Kimono", "Yukata", "Baju Kurung", "Baju Melayu", "Other"],
  Shoes: ["Sneakers", "Boots", "Dress Shoes", "Loafers", "Heels", "Sandals", "Flats", "Slippers", "Other"],
  Bags: ["Backpack", "Handbag", "Tote", "Crossbody", "Other"],
  Accessories: ["Hat", "Belt", "Scarf", "Tie", "Sunglasses", "Jewelry", "Watch", "Other"],
  Other: ["Other"],
} as const satisfies Record<string, readonly string[]>;

export type Category = keyof typeof TAXONOMY;
export const CATEGORIES = Object.keys(TAXONOMY) as Category[];

/** The clothing types for one category ([] if no / unknown category is chosen). */
export function typesFor(category: string): readonly string[] {
  return TAXONOMY[category as Category] ?? [];
}

/** True if this category + clothing type pair is allowed. */
export function isValidPair(category: string, clothingType: string): boolean {
  return typesFor(category).includes(clothingType);
}

// Attributes (separate from category, as in the Fashionpedia approach)
export const COLORS = [
  "Black", "White", "Gray", "Navy", "Brown",
  "Beige", "Red", "Blue", "Green", "Yellow",
  "Pink", "Purple", "Orange", "Multicolor",
];
export const SEASONS = ["All Season", "Spring/Summer", "Fall/Winter"];
export const STYLES = ["Casual", "Formal", "Smart Casual", "Athletic", "Streetwear"];
export const OCCASIONS = ["Everyday", "Work", "Evening", "Weekend", "Special Event"];
export const MATERIALS = ["Cotton", "Polyester", "Wool", "Silk", "Linen", "Denim", "Leather", "Synthetic"];
