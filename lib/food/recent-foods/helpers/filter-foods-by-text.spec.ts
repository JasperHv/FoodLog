import { describe, expect, it } from "@jest/globals"
import { filterFoodsByText } from "./filter-foods-by-text"

const nutella = { name: "Nutella", brand: "Ferrero" }
const pasteli = { name: "Pasteli", brand: "Michel" }
const creme = { name: "Crème brûlée", brand: null }
const foods = [nutella, pasteli, creme]

describe("filterFoodsByText", () => {
  it("returns every food for blank text", () => {
    expect(filterFoodsByText(foods, "")).toEqual(foods)
    expect(filterFoodsByText(foods, "   ")).toEqual(foods)
  })

  it("matches part of the name", () => {
    expect(filterFoodsByText(foods, "tell")).toEqual([nutella])
  })

  it("matches part of the brand", () => {
    expect(filterFoodsByText(foods, "mich")).toEqual([pasteli])
  })

  it("ignores case", () => {
    expect(filterFoodsByText(foods, "NUTELLA")).toEqual([nutella])
  })

  it("ignores accents, in the text and in the food", () => {
    expect(filterFoodsByText(foods, "creme brulee")).toEqual([creme])
    expect(filterFoodsByText(foods, "crème")).toEqual([creme])
  })

  it("ignores spaces around and between words", () => {
    expect(filterFoodsByText(foods, "  pasteli  ")).toEqual([pasteli])
  })

  it("needs every word to match, in any order, across name and brand", () => {
    expect(filterFoodsByText(foods, "michel pasteli")).toEqual([pasteli])
    expect(filterFoodsByText(foods, "pasteli ferrero")).toEqual([])
  })

  it("copes with a missing brand", () => {
    expect(filterFoodsByText([creme], "brulee")).toEqual([creme])
  })

  it("keeps the order of the foods", () => {
    expect(filterFoodsByText(foods, "e").map((f) => f.name)).toEqual([
      "Nutella",
      "Pasteli",
      "Crème brûlée",
    ])
  })

  it("returns an empty list when nothing matches", () => {
    expect(filterFoodsByText(foods, "xyz")).toEqual([])
  })
})
