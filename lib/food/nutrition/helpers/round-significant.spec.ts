import { describe, expect, it } from "@jest/globals"
import { roundSignificant } from "./round-significant"

describe("roundSignificant", () => {
  it("keeps 3 significant digits below 100", () => {
    expect(roundSignificant(12.345)).toBe(12.3)
    expect(roundSignificant(1.2345)).toBe(1.23)
    expect(roundSignificant(0.12345)).toBe(0.123)
  })

  it("keeps small values small", () => {
    expect(roundSignificant(0.00234)).toBe(0.00234)
    expect(roundSignificant(0.0023456)).toBe(0.00235)
  })

  it("rounds to whole numbers from 100 up", () => {
    expect(roundSignificant(123.4)).toBe(123)
    expect(roundSignificant(1234.5)).toBe(1235)
  })

  it("keeps 0 as 0", () => {
    expect(roundSignificant(0)).toBe(0)
  })

  it("never rounds a value above 0 to 0", () => {
    expect(roundSignificant(0.0000001)).toBeGreaterThan(0)
  })

  it("rounds half up, without float noise", () => {
    expect(roundSignificant(1.005)).toBe(1.01)
  })
})
