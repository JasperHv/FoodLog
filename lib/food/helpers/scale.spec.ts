import { describe, expect, it } from "@jest/globals"
import { scale } from "./scale"

describe("scale", () => {
  it("scales a per-100 value to the amount", () => {
    expect(scale(539, 50, 2)).toBe(269.5)
    expect(scale(250, 300, 2)).toBe(750)
  })

  it("returns null for a missing value, never 0", () => {
    expect(scale(null, 50, 2)).toBeNull()
    expect(scale(undefined, 50, 2)).toBeNull()
  })

  it("keeps a real 0 as 0", () => {
    expect(scale(0, 80, 2)).toBe(0)
    expect(scale(539, 0, 2)).toBe(0)
  })

  it("rounds half up without float errors", () => {
    expect(scale(1.005, 100, 2)).toBe(1.01)
    expect(scale(33.333, 100, 2)).toBe(33.33)
    expect(scale(100.5, 100, 0)).toBe(101)
    expect(scale(1.4, 100, 0)).toBe(1)
    expect(scale(1.2345, 100, 3)).toBe(1.235)
  })
})
