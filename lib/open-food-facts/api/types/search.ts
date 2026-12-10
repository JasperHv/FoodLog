import type { Nutriments } from "./shared"

/**
 * One result of a name search. Like Product, but `brands` is an array of tags
 * (e.g. ["xx:ferrero", "xx:nutella"]) and there is no ready-made image URL.
 */
export type SearchHit = {
  code: string
  product_name?: string
  brands?: string[]
  quantity?: string
  serving_size?: string
  // Same as on Product: convert with Number() either way.
  serving_quantity?: number | string
  product_quantity_unit?: string
  serving_quantity_unit?: string
  // Can be the string "unknown".
  nutriscore_grade?: string
  nova_group?: number
  // Missing for some products.
  nutriments?: Nutriments
}

// Same idea as PRODUCT_FIELDS: only ask for what the app needs.
export const SEARCH_FIELDS: (keyof SearchHit)[] = [
  "code",
  "product_name",
  "brands",
  "quantity",
  "serving_size",
  "serving_quantity",
  "product_quantity_unit",
  "serving_quantity_unit",
  "nutriscore_grade",
  "nova_group",
  "nutriments",
]

export type SearchProductsOptions = {
  /** 1-based page number. Defaults to 1. */
  page?: number
  /** Results per page. Defaults to 20. */
  pageSize?: number
}

export type SearchHealthResponse = {
  /** "success" when the server and what it depends on (Elasticsearch, Redis) are up. */
  status: string
}

export type SearchErrorResponse = {
  errors?: { title?: string }[]
}

export type SearchProductsResponse = {
  hits: SearchHit[]
  /** Total number of matches over all pages. */
  count: number
  page: number
  page_size: number
  page_count: number
}
