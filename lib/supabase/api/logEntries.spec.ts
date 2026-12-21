import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { supabase } from "@lib/supabase/client"
import { EntryNotFoundError } from "@lib/supabase/errors"
import {
  deleteLogEntry,
  getEntriesForDay,
  getEntryWithFood,
  updateEntryStatus,
  updateLogEntry,
} from "./logEntries"

// The real client reads env vars at import time and talks to the network.
jest.mock("@lib/supabase/client", () => ({
  supabase: { from: jest.fn() },
}))

type Result = { data: unknown; error: unknown }

const from = jest.mocked(supabase.from)

beforeEach(() => {
  jest.clearAllMocks()
})

describe("getEntriesForDay", () => {
  const secondOrder = jest.fn<(...args: unknown[]) => Promise<Result>>()
  const firstOrder = jest.fn((..._args: unknown[]) => ({ order: secondOrder }))
  const eqDate = jest.fn((..._args: unknown[]) => ({ order: firstOrder }))
  const eqUser = jest.fn((..._args: unknown[]) => ({ eq: eqDate }))
  const select = jest.fn((..._args: unknown[]) => ({ eq: eqUser }))

  beforeEach(() => {
    from.mockReturnValue({ select } as never)
  })

  it("reads one user's entries for one day, in day order", async () => {
    secondOrder.mockResolvedValue({ data: [], error: null })

    await getEntriesForDay("user-1", "2026-12-17")

    expect(from).toHaveBeenCalledWith("log_entries_with_nutrition")
    expect(eqUser).toHaveBeenCalledWith("user_id", "user-1")
    expect(eqDate).toHaveBeenCalledWith("entry_date", "2026-12-17")
    expect(firstOrder).toHaveBeenCalledWith("meal_slot", { ascending: true })
    expect(secondOrder).toHaveBeenCalledWith("created_at", { ascending: true })
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    secondOrder.mockResolvedValue({ data: null, error: failure })

    await expect(getEntriesForDay("user-1", "2026-12-17")).rejects.toBe(failure)
  })
})

describe("updateEntryStatus", () => {
  const select = jest.fn<(columns: string) => Promise<Result>>()
  const eq = jest.fn((..._args: unknown[]) => ({ select }))
  const update = jest.fn((..._args: unknown[]) => ({ eq }))

  beforeEach(() => {
    from.mockReturnValue({ update } as never)
  })

  it("sets the status of one entry and reads the row back", async () => {
    select.mockResolvedValue({ data: [{ id: "entry-1" }], error: null })

    await updateEntryStatus("entry-1", "eaten")

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(update).toHaveBeenCalledWith({ status: "eaten" })
    expect(eq).toHaveBeenCalledWith("id", "entry-1")
    expect(select).toHaveBeenCalledWith("id")
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    select.mockResolvedValue({ data: null, error: failure })

    await expect(updateEntryStatus("entry-1", "planned")).rejects.toBe(failure)
  })

  it("throws when no row was updated (gone, or hidden by RLS)", async () => {
    select.mockResolvedValue({ data: [], error: null })

    await expect(updateEntryStatus("entry-1", "eaten")).rejects.toThrow(
      "not found or not editable",
    )
  })
})

describe("deleteLogEntry", () => {
  const select = jest.fn<(columns: string) => Promise<Result>>()
  const eq = jest.fn((..._args: unknown[]) => ({ select }))
  const deleteRows = jest.fn((..._args: unknown[]) => ({ eq }))

  beforeEach(() => {
    from.mockReturnValue({ delete: deleteRows } as never)
  })

  it("deletes one entry and reads the row back", async () => {
    select.mockResolvedValue({ data: [{ id: "entry-1" }], error: null })

    await deleteLogEntry("entry-1")

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(deleteRows).toHaveBeenCalledTimes(1)
    expect(eq).toHaveBeenCalledWith("id", "entry-1")
    expect(select).toHaveBeenCalledWith("id")
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    select.mockResolvedValue({ data: null, error: failure })

    await expect(deleteLogEntry("entry-1")).rejects.toBe(failure)
  })

  it("throws when no row was deleted (gone, or hidden by RLS)", async () => {
    select.mockResolvedValue({ data: [], error: null })

    await expect(deleteLogEntry("entry-1")).rejects.toBeInstanceOf(
      EntryNotFoundError,
    )
  })
})

describe("getEntryWithFood", () => {
  const maybeSingle = jest.fn<() => Promise<Result>>()
  const eq = jest.fn((..._args: unknown[]) => ({ maybeSingle }))
  const select = jest.fn((..._args: unknown[]) => ({ eq }))

  beforeEach(() => {
    from.mockReturnValue({ select } as never)
  })

  it("reads one entry with its food and splits them", async () => {
    maybeSingle.mockResolvedValue({
      data: {
        id: "entry-1",
        amount: 50,
        foods: { id: "food-1", name: "Oats" },
      },
      error: null,
    })

    const result = await getEntryWithFood("entry-1")

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(select).toHaveBeenCalledWith("*, foods(*)")
    expect(eq).toHaveBeenCalledWith("id", "entry-1")
    expect(result).toEqual({
      entry: { id: "entry-1", amount: 50 },
      food: { id: "food-1", name: "Oats" },
    })
  })

  it("returns null when there is no such entry", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null })

    await expect(getEntryWithFood("entry-1")).resolves.toBeNull()
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    maybeSingle.mockResolvedValue({ data: null, error: failure })

    await expect(getEntryWithFood("entry-1")).rejects.toBe(failure)
  })
})

describe("updateLogEntry", () => {
  const select = jest.fn<(columns: string) => Promise<Result>>()
  const eq = jest.fn((..._args: unknown[]) => ({ select }))
  const update = jest.fn((..._args: unknown[]) => ({ eq }))

  beforeEach(() => {
    from.mockReturnValue({ update } as never)
  })

  it("sends only the given fields for one entry and reads the row back", async () => {
    select.mockResolvedValue({ data: [{ id: "entry-1" }], error: null })

    await updateLogEntry("entry-1", { amount: 75 })

    expect(from).toHaveBeenCalledWith("log_entries")
    expect(update).toHaveBeenCalledWith({ amount: 75 })
    expect(eq).toHaveBeenCalledWith("id", "entry-1")
    expect(select).toHaveBeenCalledWith("id")
  })

  it("throws the Supabase error", async () => {
    const failure = { code: "42501", message: "denied" }
    select.mockResolvedValue({ data: null, error: failure })

    await expect(
      updateLogEntry("entry-1", { meal_slot: "lunch" }),
    ).rejects.toBe(failure)
  })

  it("throws an EntryNotFoundError when no row was updated (gone, or hidden by RLS)", async () => {
    select.mockResolvedValue({ data: [], error: null })

    await expect(
      updateLogEntry("entry-1", { amount: 75 }),
    ).rejects.toBeInstanceOf(EntryNotFoundError)
  })
})
