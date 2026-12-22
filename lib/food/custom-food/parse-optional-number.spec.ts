import { describe, expect, it } from "@jest/globals"
import { parseOptionalNumber } from "./parse-optional-number"

const MAX = 1000

describe("parseOptionalNumber", () => {
  it.each(["", "   "])("treats blank (%j) as unknown, not 0", (text) => {
    expect(parseOptionalNumber(text, MAX)).toEqual({ ok: true, value: null })
  })

  it("reads a plain number", () => {
    expect(parseOptionalNumber("42", MAX)).toEqual({ ok: true, value: 42 })
  })

  it("accepts a comma as the decimal separator and ignores spaces around it", () => {
    expect(parseOptionalNumber(" 1,5 ", MAX)).toEqual({ ok: true, value: 1.5 })
  })

  it("allows 0", () => {
    expect(parseOptionalNumber("0", MAX)).toEqual({ ok: true, value: 0 })
  })

  it("allows exactly the maximum", () => {
    expect(parseOptionalNumber("1000", MAX)).toEqual({ ok: true, value: 1000 })
  })

  it("rejects a negative number", () => {
    expect(parseOptionalNumber("-1", MAX)).toEqual({
      ok: false,
      error: "negative",
    })
  })

  it("rejects a value above the maximum", () => {
    expect(parseOptionalNumber("1000,01", MAX)).toEqual({
      ok: false,
      error: "too_large",
    })
  })

  it.each(["abc", "1.2.3", "1,2,3", "12g", "Infinity", "NaN", "1e3"])(
    "rejects %j as not a number",
    (text) => {
      expect(parseOptionalNumber(text, MAX)).toEqual({
        ok: false,
        error: "invalid_number",
      })
    },
  )
})
