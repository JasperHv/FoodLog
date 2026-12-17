import { describe, expect, it } from "@jest/globals"
import { parseDateParam, parseMealSlotParam } from "./route-params"

describe("parseDateParam", () => {
  it("accepts a valid date", () => {
    expect(parseDateParam("2026-12-17")).toBe("2026-12-17")
    expect(parseDateParam("2028-02-29")).toBe("2028-02-29") // leap day
  })

  it("rejects a date that does not exist", () => {
    expect(parseDateParam("2026-02-31")).toBeUndefined()
    expect(parseDateParam("2027-02-29")).toBeUndefined()
    expect(parseDateParam("2026-13-01")).toBeUndefined()
  })

  it("rejects other shapes", () => {
    expect(parseDateParam("banana")).toBeUndefined()
    expect(parseDateParam("2026-1-5")).toBeUndefined()
    expect(parseDateParam("2026-12-17T10:00:00Z")).toBeUndefined()
    expect(parseDateParam("")).toBeUndefined()
  })

  it("rejects a list or a missing param", () => {
    expect(parseDateParam(["2026-12-17", "2026-12-18"])).toBeUndefined()
    expect(parseDateParam(undefined)).toBeUndefined()
  })
})

describe("parseMealSlotParam", () => {
  it("accepts every meal slot", () => {
    for (const slot of [
      "breakfast",
      "snack_after_breakfast",
      "lunch",
      "snack_after_lunch",
      "dinner",
      "snack_after_dinner",
    ]) {
      expect(parseMealSlotParam(slot)).toBe(slot)
    }
  })

  it("rejects anything else", () => {
    expect(parseMealSlotParam("brunch")).toBeUndefined()
    expect(parseMealSlotParam("Breakfast")).toBeUndefined()
    expect(parseMealSlotParam(["lunch"])).toBeUndefined()
    expect(parseMealSlotParam(undefined)).toBeUndefined()
  })
})
