import { openFoodFactsClient } from "@lib/open-food-facts/client"
import { InvalidSearchQueryError } from "./errors"
import { escapeSearchQuery } from "./query"
import {
  SEARCH_FIELDS,
  SearchErrorResponse,
  SearchHealthResponse,
  SearchProductsOptions,
  SearchProductsResponse,
} from "./types/search"

// Error titles the search server uses for a query it cannot handle.
const QUERY_ERRORS = new Set(["InvalidLuceneQueryError", "FreeWildCardError"])

/**
 * Searches for products by name in the Open Food Facts database
 * (GET /search on the Search-a-licious server).
 * The text is searched as plain words: special characters are escaped first
 * (see `escapeSearchQuery`), so input like "cheese:" or "a (b" just works.
 * A query without matches is not an error: it returns an empty `hits` array.
 * @param query The search query. An empty query returns no results without calling the API.
 * @param options Which page to load and how many results per page.
 * @returns One page of search results, with the total number of matches.
 * @throws InvalidSearchQueryError if the server still rejects the query.
 * @throws Error for any other failure.
 */
export async function searchProducts(
  query: string,
  { page = 1, pageSize = 20 }: SearchProductsOptions = {},
): Promise<SearchProductsResponse> {
  const q = query.trim()
  // Search is rate limited (10 requests/min), so don't spend one on nothing.
  if (!q) {
    return { hits: [], count: 0, page, page_size: pageSize, page_count: 0 }
  }

  const response = await openFoodFactsClient("search", "/search", {
    q: escapeSearchQuery(q),
    fields: SEARCH_FIELDS.join(","),
    page: String(page),
    page_size: String(pageSize),
  })

  if (response.status === 400) {
    // Should not happen now that the query is escaped; kept as a safety net.
    const body = (await response.json()) as SearchErrorResponse
    if (body.errors?.some((e) => QUERY_ERRORS.has(e.title ?? ""))) {
      throw new InvalidSearchQueryError(q)
    }
  }
  if (!response.ok) {
    throw new Error(`Open Food Facts request failed (${response.status})`)
  }

  return (await response.json()) as SearchProductsResponse
}

/**
 * Checks whether the Search-a-licious server is up (GET /health).
 * Never throws: a failed or timed-out request just means "not healthy".
 * @returns True if the server reports success, false otherwise.
 */
export async function checkSearchHealth(): Promise<boolean> {
  try {
    const response = await openFoodFactsClient("search", "/health")
    if (!response.ok) return false

    const body = (await response.json()) as SearchHealthResponse
    return body.status === "success"
  } catch {
    return false
  }
}
