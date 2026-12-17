import { describe, expect, it } from "@jest/globals"
import { pickTrackedParams } from "./tracked-params"

describe("pickTrackedParams", () => {
  it("keeps date, mealSlot and code", () => {
    expect(
      pickTrackedParams({
        date: "2026-12-17",
        mealSlot: "lunch",
        code: "3017620422003",
      }),
    ).toEqual({
      date: "2026-12-17",
      mealSlot: "lunch",
      code: "3017620422003",
    })
  })

  it("drops params that are not on the allowlist", () => {
    expect(
      pickTrackedParams({
        date: "2026-12-17",
        access_token: "secret",
        refresh_token: "secret",
        token_hash: "secret",
        email: "a@b.nl",
      }),
    ).toEqual({ date: "2026-12-17" })
  })

  it("drops an allowed key whose value has the wrong shape", () => {
    expect(
      pickTrackedParams({ date: "banana", code: "eyJhbGciOiJIUzI1NiJ9" }),
    ).toEqual({})
  })

  it("drops a date that does not exist and a meal that is not a meal slot", () => {
    expect(
      pickTrackedParams({
        date: "2026-02-31",
        mealSlot: "eyJhbGciOiJIUzI1NiJ9",
      }),
    ).toEqual({})
  })

  it("drops array and missing values", () => {
    expect(
      pickTrackedParams({
        date: ["2026-12-17", "2026-12-18"],
        code: undefined,
      }),
    ).toEqual({})
  })

  it("returns an empty object when there are no params", () => {
    expect(pickTrackedParams({})).toEqual({})
  })
})
