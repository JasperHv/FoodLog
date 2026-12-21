import { describe, expect, it } from "@jest/globals"
import { canEditCustomFood } from "./can-edit-custom-food"

const mine = { source: "custom", created_by: "me" } as const
const base = { userId: "me", isCoach: false, showMacros: true }

describe("canEditCustomFood", () => {
  it("lets the creator edit their custom food", () => {
    expect(canEditCustomFood({ ...base, food: mine })).toBe(true)
  })

  it("lets a coach edit a custom food someone else made", () => {
    const theirs = { source: "custom", created_by: "her" } as const
    expect(canEditCustomFood({ ...base, isCoach: true, food: theirs })).toBe(true)
  })

  it("does not let a non-coach edit someone else's food", () => {
    const theirs = { source: "custom", created_by: "her" } as const
    expect(canEditCustomFood({ ...base, food: theirs })).toBe(false)
  })

  it("never offers editing to someone who may not see numbers", () => {
    expect(canEditCustomFood({ ...base, showMacros: false, food: mine })).toBe(false)
  })

  it("never offers editing an Open Food Facts food", () => {
    const off = { source: "off", created_by: "me" } as const
    expect(canEditCustomFood({ ...base, food: off })).toBe(false)
  })

  it("offers nothing while signed out", () => {
    expect(canEditCustomFood({ ...base, userId: undefined, food: mine })).toBe(false)
  })
})
