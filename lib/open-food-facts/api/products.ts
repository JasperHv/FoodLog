import { openFoodFactsClient } from "@lib/open-food-facts/client"
import { InvalidBarcodeError } from "./errors"
import {
  GetProductResponse,
  PRODUCT_FIELDS,
  Product,
  ProductHealthResponse,
} from "./types/products"

/**
 * Looks up one product by barcode (GET /api/v3/product/{code}).
 *
 * We don't send `product_type`: it defaults to the type of the server we call,
 * which is "food", so non-food barcodes come back as a 404 (-> null).
 * @param code The product barcode.
 * @returns The product, or null if it does not exist.
 * @throws InvalidBarcodeError if the barcode is malformed.
 * @throws Error for any other failure.
 */
export async function getProductByBarcode(
  code: string,
): Promise<Product | null> {
  // "." and ".." are not changed by encodeURIComponent, and the URL parser
  // would turn them into a different route.
  if (/^\.+$/.test(code)) throw new InvalidBarcodeError(code)

  const response = await openFoodFactsClient(
    "product",
    `/api/v3/product/${encodeURIComponent(code)}`,
    { fields: PRODUCT_FIELDS.join(",") },
  )

  if (response.status === 404) {
    // A malformed barcode and an unknown one are both 404s; only the error
    // ids in the body tell them apart ("invalid_code" vs just "product_not_found").
    const body = (await response.json()) as GetProductResponse
    if (body.errors?.some((e) => e.message?.id === "invalid_code")) {
      throw new InvalidBarcodeError(code)
    }
    return null
  }
  if (!response.ok) {
    throw new Error(`Open Food Facts request failed (${response.status})`)
  }

  const body = (await response.json()) as GetProductResponse
  if (!body.product) return null
  return body.product
}

/**
 * Checks whether the Open Food Facts product API is up (GET /api/v3/health).
 * Never throws: a failed or timed-out request just means "not healthy".
 * @returns True if the server reports "pass", false otherwise.
 */
export async function checkProductHealth(): Promise<boolean> {
  try {
    const response = await openFoodFactsClient("product", "/api/v3/health")
    if (!response.ok) return false

    const body = (await response.json()) as ProductHealthResponse
    return body.status === "pass"
  } catch {
    return false
  }
}
