import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { openFoodFactsClient } from "@lib/open-food-facts/client"
import { InvalidBarcodeError } from "./errors"
import { getProductByBarcode } from "./products"
import { PRODUCT_FIELDS } from "./types/products"

// The real client reads env vars at import time and talks to the network.
jest.mock("@lib/open-food-facts/client", () => ({
  openFoodFactsClient: jest.fn(),
}))

const client = jest.mocked(openFoodFactsClient)

/** A minimal stand-in for a fetch Response. */
function respond(status: number, body: unknown = {}): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  } as Response
}

beforeEach(() => {
  client.mockReset()
})

describe("getProductByBarcode", () => {
  it("calls the v3 product endpoint on the product host with our fields", async () => {
    client.mockResolvedValue(respond(200, { product: { code: "123" } }))

    await getProductByBarcode("123")

    expect(client).toHaveBeenCalledWith("product", "/api/v3/product/123", {
      fields: PRODUCT_FIELDS.join(","),
    })
  })

  it("url-encodes the barcode", async () => {
    client.mockResolvedValue(respond(200, { product: { code: "a/b" } }))

    await getProductByBarcode("a/b")

    expect(client.mock.calls[0]?.[1]).toBe("/api/v3/product/a%2Fb")
  })

  it("returns the product", async () => {
    const product = { code: "123", product_name: "Nutella" }
    client.mockResolvedValue(respond(200, { status: "success", product }))

    await expect(getProductByBarcode("123")).resolves.toEqual(product)
  })

  it("returns null when a successful response has no product", async () => {
    client.mockResolvedValue(respond(200, {}))

    await expect(getProductByBarcode("123")).resolves.toBeNull()
  })

  it("returns null when the product does not exist", async () => {
    client.mockResolvedValue(
      respond(404, {
        errors: [{ message: { id: "product_not_found" } }],
      }),
    )

    await expect(getProductByBarcode("7777777777774")).resolves.toBeNull()
  })

  it("throws InvalidBarcodeError for a malformed barcode", async () => {
    client.mockResolvedValue(
      respond(404, {
        errors: [
          { message: { id: "invalid_code" } },
          { message: { id: "product_not_found" } },
        ],
      }),
    )

    const result = getProductByBarcode("abc")

    await expect(result).rejects.toBeInstanceOf(InvalidBarcodeError)
    await expect(result).rejects.toMatchObject({ code: "abc" })
  })

  it("throws a plain error for other failures", async () => {
    client.mockResolvedValue(respond(503))

    const result = getProductByBarcode("123")

    await expect(result).rejects.toThrow("failed (503)")
    await expect(result).rejects.not.toBeInstanceOf(InvalidBarcodeError)
  })

  it("passes on network errors and timeouts", async () => {
    client.mockRejectedValue(new Error("aborted"))

    await expect(getProductByBarcode("123")).rejects.toThrow("aborted")
  })
})
