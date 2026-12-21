import { describe, expect, it } from "@jest/globals"
import type { Food } from "@lib/supabase/api"
import { addMatchingCustomFoods } from "./add-matching-custom-foods"

const food = (id: string, name: string) => ({ id, name, brand: null }) as Food

const pasta = food("1", "Pasta")
const pastry = food("2", "Pastry")
const rice = food("3", "Rice")

describe("addMatchingCustomFoods", () => {
  it("shows only the recents when nothing is typed", () => {
    expect(addMatchingCustomFoods([pasta], [pastry, rice], "  ")).toEqual([pasta])
  })

  it("adds the custom foods that match the text after the recents", () => {
    expect(addMatchingCustomFoods([pasta], [pastry, rice], "pas")).toEqual([pasta, pastry])
  })

  it("shows a custom food that is also a recent once, in the recents", () => {
    expect(addMatchingCustomFoods([pasta], [pasta, pastry], "pas")).toEqual([pasta, pastry])
  })
})
