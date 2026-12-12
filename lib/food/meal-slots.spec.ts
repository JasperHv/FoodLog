import { describe, expect, it } from "@jest/globals"
import { getDefaultMealSlot } from "./meal-slots"

const at = (hour: number, minute = 0) => new Date(2026, 11, 12, hour, minute)

describe("getDefaultMealSlot", () => {
  it("returns snack_after_dinner before 05:00", () => {
    expect(getDefaultMealSlot(at(0))).toBe("snack_after_dinner")
    expect(getDefaultMealSlot(at(4, 59))).toBe("snack_after_dinner")
  })

  it("returns breakfast from 05:00", () => {
    expect(getDefaultMealSlot(at(5, 0))).toBe("breakfast")
    expect(getDefaultMealSlot(at(9, 59))).toBe("breakfast")
  })

  it("returns snack_after_breakfast from 10:00", () => {
    expect(getDefaultMealSlot(at(10, 0))).toBe("snack_after_breakfast")
    expect(getDefaultMealSlot(at(11, 59))).toBe("snack_after_breakfast")
  })

  it("returns lunch from 12:00", () => {
    expect(getDefaultMealSlot(at(12, 0))).toBe("lunch")
    expect(getDefaultMealSlot(at(13, 59))).toBe("lunch")
  })

  it("returns snack_after_lunch from 14:00", () => {
    expect(getDefaultMealSlot(at(14, 0))).toBe("snack_after_lunch")
    expect(getDefaultMealSlot(at(16, 59))).toBe("snack_after_lunch")
  })

  it("returns dinner from 17:00", () => {
    expect(getDefaultMealSlot(at(17, 0))).toBe("dinner")
    expect(getDefaultMealSlot(at(19, 59))).toBe("dinner")
  })

  it("returns snack_after_dinner from 20:00", () => {
    expect(getDefaultMealSlot(at(20, 0))).toBe("snack_after_dinner")
    expect(getDefaultMealSlot(at(23, 59))).toBe("snack_after_dinner")
  })
})
