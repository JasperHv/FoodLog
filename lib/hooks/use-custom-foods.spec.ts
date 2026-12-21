import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { getCustomFoods, type Food } from "@lib/supabase/api"
import { renderHook, waitFor } from "@testing-library/react-native"
import { useCustomFoods } from "./use-custom-foods"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/supabase/api", () => ({ getCustomFoods: jest.fn() }))

// useFocusEffect needs a navigator: this stand-in runs the effect on mount.
jest.mock("expo-router", () => {
  const { useEffect } = require("react")
  return {
    useFocusEffect: (effect: () => void) => useEffect(effect, [effect]),
  }
})

const mockUseSession = jest.mocked(useSession)
const mockGet = jest.mocked(getCustomFoods)

const food = (id: string) => ({ id, name: `Food ${id}` }) as Food

beforeEach(() => {
  jest.resetAllMocks()
  mockUseSession.mockReturnValue({
    session: { user: { id: "user-1" } },
    isLoading: false,
  } as never)
})

describe("useCustomFoods", () => {
  it("loads the custom foods", async () => {
    mockGet.mockResolvedValue([food("a"), food("b")])

    const { result } = await renderHook(() => useCustomFoods())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.foods).toEqual([food("a"), food("b")])
    expect(result.current.error).toBeNull()
  })

  it("keeps the error and an empty list when the load fails", async () => {
    mockGet.mockRejectedValue(new Error("offline"))

    const { result } = await renderHook(() => useCustomFoods())

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.foods).toEqual([])
    expect(result.current.error?.message).toBe("offline")
  })

  it("loads nothing while signed out", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)

    const { result } = await renderHook(() => useCustomFoods())

    expect(mockGet).not.toHaveBeenCalled()
    expect(result.current.foods).toEqual([])
    expect(result.current.isLoading).toBe(false)
  })
})
