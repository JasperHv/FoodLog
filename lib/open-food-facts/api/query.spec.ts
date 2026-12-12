import { describe, expect, it } from "@jest/globals"
import { escapeSearchQuery } from "./query"

describe("escapeSearchQuery", () => {
  it("leaves plain words and numbers alone", () => {
    expect(escapeSearchQuery("nutella")).toBe("nutella")
    expect(escapeSearchQuery("pindakaas 350g")).toBe("pindakaas 350g")
  })

  it("escapes a colon, so it is not read as a field", () => {
    expect(escapeSearchQuery("cheese:")).toBe("cheese\\:")
    expect(escapeSearchQuery("cheese: milk")).toBe("cheese\\: milk")
  })

  it("escapes brackets, quotes and wildcards", () => {
    expect(escapeSearchQuery("a (b")).toBe("a \\(b")
    expect(escapeSearchQuery("[x]")).toBe("\\[x\\]")
    expect(escapeSearchQuery('say "hi')).toBe('say \\"hi')
    expect(escapeSearchQuery("*")).toBe("\\*")
    expect(escapeSearchQuery("what?")).toBe("what\\?")
  })

  it("escapes operators made of symbols", () => {
    expect(escapeSearchQuery("a && b || !c")).toBe("a \\&\\& b \\|\\| \\!c")
    expect(escapeSearchQuery("a + b - c")).toBe("a \\+ b \\- c")
    expect(escapeSearchQuery("coca-cola")).toBe("coca\\-cola")
    expect(escapeSearchQuery("a/b ~ c^2")).toBe("a\\/b \\~ c\\^2")
  })

  it("escapes a backslash", () => {
    expect(escapeSearchQuery("a \\ b")).toBe("a \\\\ b")
  })

  it("turns AND, OR and NOT into plain words", () => {
    expect(escapeSearchQuery("milk OR")).toBe("milk or")
    expect(escapeSearchQuery("fish AND chips")).toBe("fish and chips")
    expect(escapeSearchQuery("NOT milk")).toBe("not milk")
  })

  it("does not change words that only contain an operator", () => {
    expect(escapeSearchQuery("ORANGE BRANDY")).toBe("ORANGE BRANDY")
  })
})
