import { describe, expect, it } from "@jest/globals"
import { setEntryStatusInList } from "./set-entry-status-in-list"

const entries = [
  { id: "a", status: "planned" as const },
  { id: "b", status: "eaten" as const },
]

describe("setEntryStatusInList", () => {
  it("changes the status of the matching entry only", () => {
    expect(setEntryStatusInList(entries, "a", "eaten")).toEqual([
      { id: "a", status: "eaten" },
      { id: "b", status: "eaten" },
    ])
  })

  it("does not change the input", () => {
    setEntryStatusInList(entries, "a", "eaten")
    expect(entries[0].status).toBe("planned")
  })

  it("returns equal entries when no id matches", () => {
    expect(setEntryStatusInList(entries, "x", "eaten")).toEqual(entries)
  })
})
