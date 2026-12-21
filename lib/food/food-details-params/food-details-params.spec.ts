import { describe, expect, it } from "@jest/globals"
import { parseFoodReference, toFoodDetailsParams } from "./food-details-params"

const ID = "3f2b8c1e-9d4a-4e6b-8a57-1c2d3e4f5a6b"

describe("parseFoodReference", () => {
  it("looks up by id when the foodId is a UUID", () => {
    expect(parseFoodReference({ foodId: ID })).toEqual({ kind: "id", value: ID })
  })

  it("looks up by code when there is no foodId", () => {
    expect(parseFoodReference({ code: "8710398" })).toEqual({
      kind: "code",
      value: "8710398",
    })
  })

  it("prefers the foodId over a code", () => {
    expect(parseFoodReference({ foodId: ID, code: "8710398" })).toEqual({
      kind: "id",
      value: ID,
    })
  })

  it("does not fall back to the code when the foodId is not a UUID", () => {
    expect(parseFoodReference({ foodId: "banana", code: "8710398" })).toBeUndefined()
    expect(parseFoodReference({ foodId: "" })).toBeUndefined()
    expect(parseFoodReference({ foodId: [ID, ID] })).toBeUndefined()
  })

  it("finds nothing without a usable param", () => {
    expect(parseFoodReference({})).toBeUndefined()
    expect(parseFoodReference({ code: "" })).toBeUndefined()
    expect(parseFoodReference({ code: ["1", "2"] })).toBeUndefined()
  })
})

describe("toFoodDetailsParams", () => {
  it("opens a food with a barcode by its code, even when it has an id", () => {
    expect(toFoodDetailsParams({ id: ID, barcode: "8710398" })).toEqual({
      code: "8710398",
    })
  })

  it("opens a custom food (no barcode) by its id", () => {
    expect(toFoodDetailsParams({ id: ID, barcode: null })).toEqual({
      foodId: ID,
    })
  })

  it("has nothing to open without a barcode or an id", () => {
    expect(toFoodDetailsParams({ barcode: null })).toBeUndefined()
    expect(toFoodDetailsParams({})).toBeUndefined()
  })
})
