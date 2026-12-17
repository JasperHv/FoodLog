import { describe, expect, it } from "@jest/globals"
import { groupByMeal, type GroupableEntry } from "./meal-groups"

type TestEntry = GroupableEntry & { id: string }

const entry = (id: string, overrides: Partial<TestEntry> = {}): TestEntry => ({
  id,
  meal_slot: "breakfast",
  status: "eaten",
  kcal: 100,
  created_at: "2026-12-17T08:00:00Z",
  ...overrides,
})

describe("groupByMeal", () => {
  it("returns nothing for an empty day", () => {
    expect(groupByMeal([])).toEqual([])
  })

  it("returns only meals that have entries, in day order", () => {
    const groups = groupByMeal([
      entry("dinner", { meal_slot: "dinner" }),
      entry("breakfast", { meal_slot: "breakfast" }),
      entry("snack", { meal_slot: "snack_after_lunch" }),
    ])
    expect(groups.map((g) => g.slot)).toEqual([
      "breakfast",
      "snack_after_lunch",
      "dinner",
    ])
  })

  it("orders entries inside a meal by created_at, oldest first", () => {
    const [group] = groupByMeal([
      entry("late", { created_at: "2026-12-17T09:30:00Z" }),
      entry("early", { created_at: "2026-12-17T07:00:00Z" }),
      entry("none", { created_at: null }),
    ])
    expect(group.entries.map((e) => e.id)).toEqual(["early", "late", "none"])
  })

  it("does not change the input", () => {
    const input = [
      entry("b", { created_at: "2026-12-17T09:00:00Z" }),
      entry("a", { created_at: "2026-12-17T07:00:00Z" }),
    ]
    groupByMeal(input)
    expect(input.map((e) => e.id)).toEqual(["b", "a"])
  })

  it("sums a meal's kcal over eaten and planned entries", () => {
    const [group] = groupByMeal([
      entry("a", { kcal: 200 }),
      entry("b", { kcal: 150 }),
      entry("planned", { status: "planned", kcal: 500 }),
    ])
    expect(group.kcal).toBe(850)
    expect(group.entries).toHaveLength(3)
  })

  it("gives each meal its whole-percent share of the day's kcal", () => {
    const groups = groupByMeal([
      entry("b", { meal_slot: "breakfast", kcal: 250 }),
      entry("l", { meal_slot: "lunch", kcal: 750 }),
    ])
    expect(groups.map((g) => g.share)).toEqual([25, 75])
  })

  it("counts planned entries in the day total, so shares add up to 100", () => {
    const groups = groupByMeal([
      entry("b", { meal_slot: "breakfast", kcal: 300 }),
      entry("l", { meal_slot: "lunch", status: "planned", kcal: 700 }),
    ])
    expect(groups.map((g) => g.share)).toEqual([30, 70])
    expect(groups[1].kcal).toBe(700)
  })

  it("marks a meal as planned only when none of its entries is eaten", () => {
    const groups = groupByMeal([
      entry("b", { meal_slot: "breakfast", status: "eaten" }),
      entry("l1", { meal_slot: "lunch", status: "planned" }),
      entry("l2", { meal_slot: "lunch", status: "eaten" }),
      entry("d", { meal_slot: "dinner", status: "planned" }),
    ])
    expect(groups.map((g) => g.plannedOnly)).toEqual([false, false, true])
  })

  it("treats null kcal as nothing", () => {
    const groups = groupByMeal([
      entry("a", { kcal: 400 }),
      entry("b", { kcal: null }),
    ])
    expect(groups[0].kcal).toBe(400)
    expect(groups[0].share).toBe(100)
  })

  it("has no share when the day has no calories at all", () => {
    const groups = groupByMeal([
      entry("a", { status: "planned", kcal: null }),
      entry("b", { kcal: null }),
    ])
    expect(groups[0].share).toBeNull()
    expect(groups[0].kcal).toBe(0)
  })

  it("leaves out entries without a meal slot", () => {
    expect(groupByMeal([entry("a", { meal_slot: null })])).toEqual([])
  })
})
