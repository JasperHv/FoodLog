import { describe, expect, it } from "@jest/globals"
import { sumEaten, type TotalsEntry } from "./day-totals"

const entry = (overrides: Partial<TotalsEntry> = {}): TotalsEntry => ({
  status: "eaten",
  kcal: 100,
  protein_g: 10,
  carbs_g: 20,
  fat_g: 5,
  ...overrides,
})

describe("sumEaten", () => {
  it("returns zeros for an empty day", () => {
    expect(sumEaten([])).toEqual({
      kcal: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      entriesMissingData: 0,
    })
  })

  it("adds up eaten entries", () => {
    expect(sumEaten([entry(), entry({ kcal: 250, protein_g: 4 })])).toEqual({
      kcal: 350,
      protein_g: 14,
      carbs_g: 40,
      fat_g: 10,
      entriesMissingData: 0,
    })
  })

  it("does not count planned entries", () => {
    const totals = sumEaten([entry(), entry({ status: "planned", kcal: 900 })])
    expect(totals.kcal).toBe(100)
  })

  it("ignores entries without a status", () => {
    expect(sumEaten([entry({ status: null })]).kcal).toBe(0)
  })

  it("skips a null macro without hiding the rest of the entry", () => {
    const totals = sumEaten([entry({ protein_g: null })])
    expect(totals.protein_g).toBe(0)
    expect(totals.kcal).toBe(100)
  })

  it.each(["kcal", "protein_g", "carbs_g", "fat_g"] as const)(
    "counts an eaten entry with a null %s as missing data",
    (field) => {
      const totals = sumEaten([entry(), entry({ [field]: null })])
      expect(totals.entriesMissingData).toBe(1)
    },
  )

  it("counts an entry once however many values are missing", () => {
    const totals = sumEaten([
      entry(),
      entry({ kcal: null, protein_g: null, carbs_g: null, fat_g: null }),
    ])
    expect(totals.entriesMissingData).toBe(1)
    expect(totals.kcal).toBe(100)
  })

  it("does not count planned entries as missing data", () => {
    const totals = sumEaten([entry({ status: "planned", kcal: null })])
    expect(totals.entriesMissingData).toBe(0)
  })

  it("rounds to whole numbers at the end, not per entry", () => {
    const totals = sumEaten([entry({ kcal: 100.4 }), entry({ kcal: 100.4 })])
    expect(totals.kcal).toBe(201) // 200.8, not 100 + 100
  })
})
