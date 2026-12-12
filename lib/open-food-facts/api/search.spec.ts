import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { openFoodFactsClient } from "@lib/open-food-facts/client"
import { InvalidSearchQueryError } from "./errors"
import { checkSearchHealth, searchProducts } from "./search"
import { SEARCH_FIELDS } from "./types/search"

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

const page = {
  hits: [{ code: "1", product_name: "Nutella" }],
  count: 358,
  page: 1,
  page_size: 20,
  page_count: 18,
}

beforeEach(() => {
  client.mockReset()
})

describe("searchProducts", () => {
  it("calls /search on the search host with our defaults", async () => {
    client.mockResolvedValue(respond(200, page))

    await searchProducts("nutella")

    expect(client).toHaveBeenCalledWith("search", "/search", {
      q: "nutella",
      fields: SEARCH_FIELDS.join(","),
      page: "1",
      page_size: "20",
    })
  })

  it("escapes special characters in the query", async () => {
    client.mockResolvedValue(respond(200, page))

    await searchProducts("cheese: (milk OR")

    expect(client.mock.calls[0]?.[2]).toMatchObject({
      q: "cheese\\: \\(milk or",
    })
  })

  it("passes the page and page size on", async () => {
    client.mockResolvedValue(respond(200, page))

    await searchProducts("nutella", { page: 3, pageSize: 5 })

    expect(client.mock.calls[0]?.[2]).toMatchObject({
      page: "3",
      page_size: "5",
    })
  })

  it("trims the query", async () => {
    client.mockResolvedValue(respond(200, page))

    await searchProducts("  nutella  ")

    expect(client.mock.calls[0]?.[2]).toMatchObject({ q: "nutella" })
  })

  it("returns the response body", async () => {
    client.mockResolvedValue(respond(200, page))

    await expect(searchProducts("nutella")).resolves.toEqual(page)
  })

  it("returns an empty result without an error when nothing matches", async () => {
    const empty = { hits: [], count: 0, page: 1, page_size: 20, page_count: 0 }
    client.mockResolvedValue(respond(200, empty))

    await expect(searchProducts("zzzzqqq")).resolves.toEqual(empty)
  })

  it.each(["", "   "])(
    "does not call the API for the empty query %p",
    async (query) => {
      const result = await searchProducts(query, { pageSize: 10 })

      expect(client).not.toHaveBeenCalled()
      expect(result).toEqual({
        hits: [],
        count: 0,
        page: 1,
        page_size: 10,
        page_count: 0,
      })
    },
  )

  it.each(["InvalidLuceneQueryError", "FreeWildCardError"])(
    "throws InvalidSearchQueryError when the server rejects the query (%s)",
    async (title) => {
      client.mockResolvedValue(respond(400, { errors: [{ title }] }))

      const result = searchProducts("  cheese:  ")

      await expect(result).rejects.toBeInstanceOf(InvalidSearchQueryError)
      await expect(result).rejects.toMatchObject({ query: "cheese:" })
    },
  )

  it("throws a plain error for a 400 that is not about the query", async () => {
    client.mockResolvedValue(respond(400, { errors: [{ title: "Other" }] }))

    const result = searchProducts("nutella")

    await expect(result).rejects.toThrow("failed (400)")
    await expect(result).rejects.not.toBeInstanceOf(InvalidSearchQueryError)
  })

  it("throws a plain error for invalid parameters (422)", async () => {
    client.mockResolvedValue(respond(422, { detail: [] }))

    await expect(searchProducts("nutella", { page: 0 })).rejects.toThrow(
      "failed (422)",
    )
  })

  it("throws when the request fails", async () => {
    client.mockResolvedValue(respond(503))

    await expect(searchProducts("nutella")).rejects.toThrow("failed (503)")
  })

  it("passes on network errors and timeouts", async () => {
    client.mockRejectedValue(new Error("aborted"))

    await expect(searchProducts("nutella")).rejects.toThrow("aborted")
  })
})

describe("checkSearchHealth", () => {
  it("calls /health on the search host", async () => {
    client.mockResolvedValue(respond(200, { status: "success" }))

    await checkSearchHealth()

    expect(client).toHaveBeenCalledWith("search", "/health")
  })

  it("is true when the server reports success", async () => {
    client.mockResolvedValue(respond(200, { status: "success" }))

    await expect(checkSearchHealth()).resolves.toBe(true)
  })

  it("is false when the server reports anything else", async () => {
    client.mockResolvedValue(respond(200, { status: "failure" }))

    await expect(checkSearchHealth()).resolves.toBe(false)
  })

  it("is false when the request fails", async () => {
    client.mockResolvedValue(respond(503))

    await expect(checkSearchHealth()).resolves.toBe(false)
  })

  it("is false instead of throwing on network errors and timeouts", async () => {
    client.mockRejectedValue(new Error("aborted"))

    await expect(checkSearchHealth()).resolves.toBe(false)
  })

  it("is false when the response is not valid json", async () => {
    client.mockResolvedValue({
      status: 200,
      ok: true,
      json: async () => {
        throw new SyntaxError("Unexpected token")
      },
    } as unknown as Response)

    await expect(checkSearchHealth()).resolves.toBe(false)
  })
})
