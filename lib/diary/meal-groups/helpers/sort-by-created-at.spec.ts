import { describe, expect, it } from "@jest/globals"
import { sortByCreatedAt } from "./sort-by-created-at"

const at = (created_at: string | null) => ({ created_at })

describe("sortByCreatedAt", () => {
  it("puts the older entry first", () => {
    expect(
      sortByCreatedAt(at("2026-12-17T07:00:00Z"), at("2026-12-17T09:00:00Z")),
    ).toBe(-1)
    expect(
      sortByCreatedAt(at("2026-12-17T09:00:00Z"), at("2026-12-17T07:00:00Z")),
    ).toBe(1)
  })

  it("keeps equal timestamps in place", () => {
    expect(
      sortByCreatedAt(at("2026-12-17T07:00:00Z"), at("2026-12-17T07:00:00Z")),
    ).toBe(0)
    expect(sortByCreatedAt(at(null), at(null))).toBe(0)
  })

  it("puts an entry without a timestamp last", () => {
    expect(sortByCreatedAt(at(null), at("2026-12-17T07:00:00Z"))).toBe(1)
    expect(sortByCreatedAt(at("2026-12-17T07:00:00Z"), at(null))).toBe(-1)
  })

  it("sorts a list", () => {
    const sorted = [
      at(null),
      at("2026-12-17T09:00:00Z"),
      at("2026-12-17T07:00:00Z"),
    ].sort(sortByCreatedAt)
    expect(sorted.map((e) => e.created_at)).toEqual([
      "2026-12-17T07:00:00Z",
      "2026-12-17T09:00:00Z",
      null,
    ])
  })
})
