import { describe, expect, it } from "@jest/globals"
import { canToggleStatus, statusForDate } from "./entry-status"

const today = "2026-12-17"

describe("statusForDate", () => {
  it("is eaten for today", () => {
    expect(statusForDate("2026-12-17", today)).toBe("eaten")
  })

  it("is eaten for a past day, also across a month and year", () => {
    expect(statusForDate("2026-12-16", today)).toBe("eaten")
    expect(statusForDate("2026-11-30", today)).toBe("eaten")
    expect(statusForDate("2025-12-31", today)).toBe("eaten")
  })

  it("is planned for a future day, also across a month and year", () => {
    expect(statusForDate("2026-12-18", today)).toBe("planned")
    expect(statusForDate("2027-01-01", today)).toBe("planned")
  })
})

describe("canToggleStatus", () => {
  it("is true for today and the past", () => {
    expect(canToggleStatus("2026-12-17", today)).toBe(true)
    expect(canToggleStatus("2026-12-10", today)).toBe(true)
  })

  it("is false for the future", () => {
    expect(canToggleStatus("2026-12-18", today)).toBe(false)
  })
})
