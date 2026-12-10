import { openFoodFactsClient } from "@lib/open-food-facts/client"
import {
  SEARCH_FIELDS,
  SearchHealthResponse,
  SearchProductsOptions,
  SearchProductsResponse,
} from "./types/search"

/**
 * Searches for products by name in the Open Food Facts database
 * (GET /search on the Search-a-licious server).
 * A query without matches is not an error: it returns an empty `hits` array.
 * @param query The search query. An empty query returns no results without calling the API.
 * @param options Which page to load and how many results per page.
 * @returns One page of search results, with the total number of matches.
 * @throws Error if the request fails.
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
    q,
    fields: SEARCH_FIELDS.join(","),
    page: String(page),
    page_size: String(pageSize),
  })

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
