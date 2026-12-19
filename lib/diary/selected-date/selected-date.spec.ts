import { describe, expect, it } from "@jest/globals"
import { resolveSelectedDate } from "./selected-date"

describe("resolveSelectedDate", () => {
  it("follows today when the user was on the old today", () => {
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-18",
        previousToday: "2026-12-18",
        currentToday: "2026-12-19",
      }),
    ).toBe("2026-12-19")
  })

  it("keeps a day the user picked in the past", () => {
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-14",
        previousToday: "2026-12-18",
        currentToday: "2026-12-19",
      }),
    ).toBe("2026-12-14")
  })

  it("keeps a day the user picked in the future, even the new today", () => {
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-19",
        previousToday: "2026-12-18",
        currentToday: "2026-12-19",
      }),
    ).toBe("2026-12-19")
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-24",
        previousToday: "2026-12-18",
        currentToday: "2026-12-19",
      }),
    ).toBe("2026-12-24")
  })

  it("changes nothing when the date did not change", () => {
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-18",
        previousToday: "2026-12-18",
        currentToday: "2026-12-18",
      }),
    ).toBe("2026-12-18")
  })

  it("crosses a year boundary", () => {
    expect(
      resolveSelectedDate({
        selectedDate: "2026-12-31",
        previousToday: "2026-12-31",
        currentToday: "2027-01-01",
      }),
    ).toBe("2027-01-01")
  })
})
