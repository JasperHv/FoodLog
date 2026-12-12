// Characters with a meaning in Lucene query syntax.
const LUCENE_SPECIAL = /[+\-&|!(){}[\]^"~*?:\\/]/g

/**
 * Makes user input safe to send as the search query (`q`).
 * The search server reads `q` as Lucene syntax, so "cheese:" (a field with no
 * value), "a (b" or "milk OR" are rejected, and "cheese: milk" is read as a
 * search in a field called "cheese". Nobody types those on purpose in a food
 * search, so every special character is escaped and the text is searched as
 * plain words. The operators AND, OR and NOT are lowercased, which makes them
 * ordinary words.
 * @param query The text the user typed.
 * @returns The query to send to the search server.
 */
export function escapeSearchQuery(query: string): string {
  return query
    .replace(LUCENE_SPECIAL, "\\$&")
    .replace(/\b(AND|OR|NOT)\b/g, (operator) => operator.toLowerCase())
}
