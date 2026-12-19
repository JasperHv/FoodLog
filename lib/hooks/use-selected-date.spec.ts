import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { act, renderHook } from "@testing-library/react-native"
import { AppState, type AppStateStatus } from "react-native"
import { useSelectedDate } from "./use-selected-date"

// Runs the effect on mount and whenever `mockFocus.count` changes ("refocus").
const mockFocus = { count: 0 }
jest.mock("expo-router", () => {
  const { useEffect } = require("react")
  return {
    useFocusEffect: (effect: () => void) =>
      useEffect(effect, [effect, mockFocus.count]),
  }
})

let appStateListener: ((status: AppStateStatus) => void) | undefined
const remove = jest.fn()

// Local noon, so the local date is the same in any time zone.
const at = (iso: string) => new Date(`${iso}T12:00:00`)

let clock = at("2026-12-18")
const now = () => clock

const render = () =>
  renderHook<ReturnType<typeof useSelectedDate>, object>(() =>
    useSelectedDate(now),
  )

beforeEach(() => {
  mockFocus.count = 0
  clock = at("2026-12-18")
  appStateListener = undefined
  remove.mockClear()
  jest
    .spyOn(AppState, "addEventListener")
    .mockImplementation((_type, listener) => {
      appStateListener = listener as (status: AppStateStatus) => void
      return { remove } as never
    })
})

describe("useSelectedDate", () => {
  it("starts on today", async () => {
    const { result } = await render()
    expect(result.current.today).toBe("2026-12-18")
    expect(result.current.selectedDate).toBe("2026-12-18")
  })

  it("moves to the new today when the app becomes active on a new day", async () => {
    const { result } = await render()
    clock = at("2026-12-19")
    await act(async () => appStateListener?.("active"))
    expect(result.current.today).toBe("2026-12-19")
    expect(result.current.selectedDate).toBe("2026-12-19")
  })

  it("keeps a day the user picked", async () => {
    const { result } = await render()
    await act(async () => result.current.setSelectedDate("2026-12-14"))
    clock = at("2026-12-19")
    await act(async () => appStateListener?.("active"))
    expect(result.current.today).toBe("2026-12-19")
    expect(result.current.selectedDate).toBe("2026-12-14")
  })

  it("ignores AppState changes other than active", async () => {
    const { result } = await render()
    clock = at("2026-12-19")
    await act(async () => appStateListener?.("background"))
    expect(result.current.today).toBe("2026-12-18")
  })

  it("moves to the new today when the screen is focused again", async () => {
    const { result, rerender } = await render()
    clock = at("2026-12-19")
    mockFocus.count++
    await rerender({})
    expect(result.current.selectedDate).toBe("2026-12-19")
  })

  it("keeps the same state when the date did not change", async () => {
    const { result } = await render()
    await act(async () => appStateListener?.("active"))
    expect(result.current.today).toBe("2026-12-18")
    expect(result.current.selectedDate).toBe("2026-12-18")
  })

  it("stops listening on unmount", async () => {
    const { unmount } = await render()
    await unmount()
    expect(remove).toHaveBeenCalled()
  })
})
