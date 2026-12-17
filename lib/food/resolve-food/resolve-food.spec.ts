import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { getProductByBarcode } from "@lib/open-food-facts/api"
import { productToFood } from "@lib/open-food-facts/api/mapper/products"
import { addLogEntry, getFoodByCode, saveFood } from "@lib/supabase/api"
import { addFoodToDiary, findFood } from "./resolve-food"

// The real clients read env vars at import time and talk to the network.
jest.mock("@lib/supabase/api", () => ({
  addLogEntry: jest.fn(),
  getFoodByCode: jest.fn(),
  saveFood: jest.fn(),
}))
jest.mock("@lib/open-food-facts/api", () => ({
  getProductByBarcode: jest.fn(),
}))
jest.mock("@lib/open-food-facts/api/mapper/products", () => ({
  productToFood: jest.fn(),
}))

const mockGetFoodByCode = jest.mocked(getFoodByCode)
const mockSaveFood = jest.mocked(saveFood)
const mockAddLogEntry = jest.mocked(addLogEntry)
const mockGetProduct = jest.mocked(getProductByBarcode)
const mockProductToFood = jest.mocked(productToFood)

const saved = { id: "food-1", barcode: "123", name: "Pasta" }
const product = { code: "123", product_name: "Pasta" }
const unsaved = { barcode: "123", name: "Pasta", source: "off" } as const

beforeEach(() => {
  jest.resetAllMocks()
})

describe("findFood", () => {
  it("returns a food we already have without calling Open Food Facts", async () => {
    mockGetFoodByCode.mockResolvedValue(saved as never)

    await expect(findFood("123")).resolves.toEqual(saved)
    expect(mockGetFoodByCode).toHaveBeenCalledWith("123")
    expect(mockGetProduct).not.toHaveBeenCalled()
  })

  it("falls back to Open Food Facts and maps the product", async () => {
    mockGetFoodByCode.mockResolvedValue(null)
    mockGetProduct.mockResolvedValue(product as never)
    mockProductToFood.mockReturnValue(unsaved as never)

    await expect(findFood("123")).resolves.toEqual(unsaved)
    expect(mockGetProduct).toHaveBeenCalledWith("123")
    expect(mockProductToFood).toHaveBeenCalledWith(product)
  })

  it("returns null when Open Food Facts has no such product", async () => {
    mockGetFoodByCode.mockResolvedValue(null)
    mockGetProduct.mockResolvedValue(null)

    await expect(findFood("123")).resolves.toBeNull()
    expect(mockProductToFood).not.toHaveBeenCalled()
  })

  it("returns null when the product has no name", async () => {
    mockGetFoodByCode.mockResolvedValue(null)
    mockGetProduct.mockResolvedValue(product as never)
    mockProductToFood.mockReturnValue(null)

    await expect(findFood("123")).resolves.toBeNull()
  })

  it("throws when our lookup fails, without calling Open Food Facts", async () => {
    const failure = new Error("denied")
    mockGetFoodByCode.mockRejectedValue(failure)

    await expect(findFood("123")).rejects.toBe(failure)
    expect(mockGetProduct).not.toHaveBeenCalled()
  })

  it("throws when the Open Food Facts request fails", async () => {
    const failure = new Error("Open Food Facts request failed (500)")
    mockGetFoodByCode.mockResolvedValue(null)
    mockGetProduct.mockRejectedValue(failure)

    await expect(findFood("123")).rejects.toBe(failure)
  })
})

describe("addFoodToDiary", () => {
  // Thursday 17 December 2026, early afternoon (local time).
  const now = new Date(2026, 11, 17, 13, 0)
  const base = {
    amount: 60,
    mealSlot: "lunch",
    date: "2026-12-17",
    userId: "user-1",
    now,
  } as const

  it("logs a food we already have, without saving it again", async () => {
    await addFoodToDiary({ ...base, food: saved as never })

    expect(mockSaveFood).not.toHaveBeenCalled()
    expect(mockAddLogEntry).toHaveBeenCalledWith(
      {
        user_id: "user-1",
        food_id: "food-1",
        entry_date: "2026-12-17",
        eaten_at: now.toISOString(),
        meal_slot: "lunch",
        amount: 60,
        status: "eaten",
      },
      "user-1",
    )
  })

  it("saves a food without an id first and logs it with the new id", async () => {
    mockSaveFood.mockResolvedValue({ ...saved, id: "food-2" } as never)

    await addFoodToDiary({ ...base, food: unsaved })

    expect(mockSaveFood).toHaveBeenCalledWith(unsaved, "user-1")
    expect(mockAddLogEntry).toHaveBeenCalledWith(
      expect.objectContaining({ food_id: "food-2" }),
      "user-1",
    )
  })

  it("logs a past day as eaten and leaves eaten_at to the database", async () => {
    await addFoodToDiary({ ...base, food: saved as never, date: "2026-12-10" })

    expect(mockAddLogEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        entry_date: "2026-12-10",
        status: "eaten",
        eaten_at: null,
      }),
      "user-1",
    )
  })

  it("logs a future day as planned, without eaten_at", async () => {
    await addFoodToDiary({ ...base, food: saved as never, date: "2026-12-18" })

    expect(mockAddLogEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        entry_date: "2026-12-18",
        status: "planned",
        eaten_at: null,
      }),
      "user-1",
    )
  })

  it("compares the day with the local date, not the UTC date", async () => {
    // 00:30 local on the 18th is still the 17th in UTC (Europe/Amsterdam).
    const justAfterMidnight = new Date(2026, 11, 18, 0, 30)

    await addFoodToDiary({
      ...base,
      food: saved as never,
      date: "2026-12-18",
      now: justAfterMidnight,
    })

    expect(mockAddLogEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "eaten",
        eaten_at: justAfterMidnight.toISOString(),
      }),
      "user-1",
    )
  })

  it("does not insert an entry when saving the food fails", async () => {
    const failure = new Error("denied")
    mockSaveFood.mockRejectedValue(failure)

    await expect(addFoodToDiary({ ...base, food: unsaved })).rejects.toBe(
      failure,
    )
    expect(mockAddLogEntry).not.toHaveBeenCalled()
  })

  it("throws when inserting the entry fails", async () => {
    const failure = new Error("denied")
    mockAddLogEntry.mockRejectedValue(failure)

    await expect(
      addFoodToDiary({ ...base, food: saved as never }),
    ).rejects.toBe(failure)
  })
})
