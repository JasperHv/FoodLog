import { describe, expect, it } from "@jest/globals"
import { roundTo } from "./round"

describe("roundTo", () => {
  it("rounds half up without float errors", () => {
    expect(roundTo(1.005, 2)).toBe(1.01)
    expect(roundTo(100.5, 0)).toBe(101)
    expect(roundTo(1.2345, 3)).toBe(1.235)
  })

  it("rounds down below the half", () => {
    expect(roundTo(33.333, 2)).toBe(33.33)
    expect(roundTo(1.4, 0)).toBe(1)
  })

  it("rounds a tiny value to 0", () => {
    expect(roundTo(0.004, 2)).toBe(0)
  })
})
