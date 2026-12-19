import { describe, expect, it } from "@jest/globals"
import { canSeeMacros } from "./can-see-macros"

describe("canSeeMacros", () => {
  it("is true for a coach without the flag", () => {
    expect(canSeeMacros({ isCoach: true, showMacros: false })).toBe(true)
  })

  it("is true for a non-coach with the flag on", () => {
    expect(canSeeMacros({ isCoach: false, showMacros: true })).toBe(true)
  })

  it("is true for a coach with the flag on", () => {
    expect(canSeeMacros({ isCoach: true, showMacros: true })).toBe(true)
  })

  it("is false for a non-coach without the flag", () => {
    expect(canSeeMacros({ isCoach: false, showMacros: false })).toBe(false)
  })

  it("is false when the state is unknown", () => {
    expect(canSeeMacros({ isCoach: null, showMacros: null })).toBe(false)
    expect(canSeeMacros({ isCoach: undefined, showMacros: undefined })).toBe(
      false,
    )
  })
})
