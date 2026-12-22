import { describe, expect, it } from "@jest/globals"
import { findDuplicate } from "./find-duplicate"

const foods = [
  { id: "1", name: "Crème fraîche", brand: null },
  { id: "2", name: "Yoghurt", brand: "Campina" },
]

describe("findDuplicate", () => {
  it("ignores case, accents and extra spaces", () => {
    expect(findDuplicate(foods, { name: " creme  FRAICHE" })?.id).toBe("1")
  })

  it("needs the same brand: a missing brand only matches a missing brand", () => {
    expect(findDuplicate(foods, { name: "Yoghurt" })).toBeUndefined()
    expect(findDuplicate(foods, { name: "yoghurt", brand: "campina" })?.id).toBe("2")
  })

  it("skips the food being edited", () => {
    expect(findDuplicate(foods, { name: "Crème fraîche" }, "1")).toBeUndefined()
  })

  it("finds nothing for a blank name", () => {
    expect(findDuplicate(foods, { name: "  " })).toBeUndefined()
  })
})
