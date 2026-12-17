import { describe, expect, it } from "@jest/globals"
import { addDays, startOfWeek, weekDays } from "./week"

describe("addDays", () => {
  it("moves forward and backward", () => {
    expect(addDays("2026-12-17", 1)).toBe("2026-12-18")
    expect(addDays("2026-12-17", -1)).toBe("2026-12-16")
  })

  it("moves a whole week", () => {
    expect(addDays("2026-12-17", 7)).toBe("2026-12-24")
    expect(addDays("2026-12-17", -7)).toBe("2026-12-10")
  })

  it("crosses a month and a year boundary", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31")
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01")
  })

  it("handles a leap day", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29")
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01")
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01")
  })

  it("is not shifted by daylight saving changes", () => {
    // Europe/Amsterdam: clocks change on 2026-03-29 and 2026-10-25.
    expect(addDays("2026-03-28", 1)).toBe("2026-03-29")
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30")
    expect(addDays("2026-10-24", 1)).toBe("2026-10-25")
    expect(addDays("2026-10-25", 1)).toBe("2026-10-26")
  })

  it("returns the same date for 0 days", () => {
    expect(addDays("2026-12-17", 0)).toBe("2026-12-17")
  })
})

describe("startOfWeek", () => {
  it("returns the date itself on a Monday", () => {
    expect(startOfWeek("2026-12-14")).toBe("2026-12-14")
  })

  it("returns the Monday for a midweek day", () => {
    expect(startOfWeek("2026-12-17")).toBe("2026-12-14") // Thursday
  })

  it("treats Sunday as the last day of the week", () => {
    expect(startOfWeek("2026-12-20")).toBe("2026-12-14")
  })

  it("crosses a year boundary", () => {
    expect(startOfWeek("2027-01-01")).toBe("2026-12-28") // Friday
  })
})

describe("weekDays", () => {
  it("returns Monday to Sunday", () => {
    expect(weekDays("2026-12-17")).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ])
  })

  it("returns the same week for every day in it", () => {
    const week = weekDays("2026-12-14")
    for (const day of week) expect(weekDays(day)).toEqual(week)
  })

  it("spans a year boundary", () => {
    expect(weekDays("2026-12-30")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ])
  })

  it("contains a leap day", () => {
    expect(weekDays("2028-02-29")).toContain("2028-02-29")
    expect(weekDays("2028-02-29")[0]).toBe("2028-02-28")
  })
})
