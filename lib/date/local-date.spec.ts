import { describe, expect, it } from "@jest/globals"
import { toLocalDateString } from "./local-date"

describe("toLocalDateString", () => {
  it("returns the local date just before midnight", () => {
    expect(toLocalDateString(new Date(2026, 11, 12, 23, 59))).toBe("2026-12-12")
  })

  it("returns the local date just after midnight", () => {
    expect(toLocalDateString(new Date(2026, 11, 13, 0, 1))).toBe("2026-12-13")
  })

  it("zero-pads single-digit months and days", () => {
    expect(toLocalDateString(new Date(2026, 0, 5))).toBe("2026-01-05")
  })

  it("does not pad two-digit months and days", () => {
    expect(toLocalDateString(new Date(2026, 11, 31))).toBe("2026-12-31")
  })
})
