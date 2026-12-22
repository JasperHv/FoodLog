type Searchable = { name: string; brand?: string | null }

/** Lower case, no accents, single spaces: "Crème  Brûlée" becomes "creme brulee". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Keeps the foods that match the text typed in the search box. Every word of
 * the text has to appear somewhere in the name or the brand, so "michel pasteli"
 * finds Pasteli by Michel. Case and accents are ignored.
 * @param foods The foods to filter, in the order to keep.
 * @param text What the user typed.
 * @returns All foods for blank text, otherwise the matching ones.
 */
export function filterFoodsByText<T extends Searchable>(
  foods: T[],
  text: string,
): T[] {
  const words = normalize(text).split(" ").filter(Boolean)
  if (words.length === 0) return foods

  return foods.filter((food) => {
    const haystack = normalize(`${food.name} ${food.brand ?? ""}`)
    return words.every((word) => haystack.includes(word))
  })
}
