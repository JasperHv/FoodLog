import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useSession } from "@lib/auth/SessionProvider"
import { getIsCoach, getProfile, type Profile } from "@lib/supabase/api"
import { act, renderHook, waitFor } from "@testing-library/react-native"
import type { PropsWithChildren } from "react"
import { ProfileProvider, useProfile } from "./ProfileProvider"

// The real modules pull in the Supabase client and read env vars at import time.
jest.mock("@lib/auth/SessionProvider", () => ({ useSession: jest.fn() }))
jest.mock("@lib/supabase/api", () => ({
  getProfile: jest.fn(),
  getIsCoach: jest.fn(),
}))

const mockUseSession = jest.mocked(useSession)
const mockGetProfile = jest.mocked(getProfile)
const mockGetIsCoach = jest.mocked(getIsCoach)

const profile = (id: string, show_macros = false) =>
  ({ id, show_macros }) as Profile

const signedIn = (userId = "user-1") =>
  mockUseSession.mockReturnValue({
    session: { user: { id: userId } },
    isLoading: false,
  } as never)

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const wrapper = ({ children }: PropsWithChildren) => (
  <ProfileProvider>{children}</ProfileProvider>
)
const render = () => renderHook(() => useProfile(), { wrapper })

beforeEach(() => {
  jest.resetAllMocks()
  jest.spyOn(console, "log").mockImplementation(() => {}) // the dev logs
  signedIn()
})

describe("useProfile", () => {
  it("hides numbers and is loading until the profile arrives", async () => {
    const request = deferred<Profile>()
    mockGetProfile.mockReturnValue(request.promise)
    mockGetIsCoach.mockResolvedValue(false)

    const { result } = await render()
    expect(result.current.isLoading).toBe(true)
    expect(result.current.showMacros).toBe(false)

    request.resolve(profile("user-1", true))
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.showMacros).toBe(true)
  })

  it("shows numbers for a non-coach with show_macros on", async () => {
    mockGetProfile.mockResolvedValue(profile("user-1", true))
    mockGetIsCoach.mockResolvedValue(false)

    const { result } = await render()
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.showMacros).toBe(true)
    expect(result.current.isCoach).toBe(false)
  })

  it("hides numbers for a non-coach with show_macros off", async () => {
    mockGetProfile.mockResolvedValue(profile("user-1", false))
    mockGetIsCoach.mockResolvedValue(false)

    const { result } = await render()
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.showMacros).toBe(false)
  })

  it("always shows numbers for a coach", async () => {
    mockGetProfile.mockResolvedValue(profile("user-1", false))
    mockGetIsCoach.mockResolvedValue(true)

    const { result } = await render()
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.isCoach).toBe(true)
    expect(result.current.showMacros).toBe(true)
  })

  it("hides numbers and sets error when the load fails, then refetch recovers", async () => {
    mockGetProfile.mockRejectedValueOnce(new Error("boom"))
    mockGetIsCoach.mockResolvedValue(true)

    const { result } = await render()
    await waitFor(() => expect(result.current.error?.message).toBe("boom"))
    expect(result.current.isLoading).toBe(false)
    expect(result.current.showMacros).toBe(false)

    mockGetProfile.mockResolvedValue(profile("user-1"))
    await act(async () => result.current.refetch())
    await waitFor(() => expect(result.current.showMacros).toBe(true))
    expect(result.current.error).toBeNull()
  })

  it("keeps the message of a Supabase-style error object", async () => {
    mockGetProfile.mockRejectedValueOnce({
      message: "JWT expired",
      code: "401",
    })
    mockGetIsCoach.mockResolvedValue(false)

    const { result } = await render()
    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.error?.message).toBe("JWT expired")
  })

  it("does not show one user's error for the next user", async () => {
    mockGetProfile.mockRejectedValueOnce(new Error("boom"))
    mockGetIsCoach.mockResolvedValue(false)
    const { result, rerender } = await render()
    await waitFor(() => expect(result.current.error?.message).toBe("boom"))

    const slow = deferred<Profile>()
    mockGetProfile.mockReturnValueOnce(slow.promise)
    signedIn("user-2")
    await rerender({})

    expect(result.current.error).toBeNull()
    expect(result.current.isLoading).toBe(true)
  })

  it("hides numbers when signed out", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: false } as never)

    const { result } = await render()
    expect(mockGetProfile).not.toHaveBeenCalled()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.showMacros).toBe(false)
    expect(result.current.profile).toBeNull()
  })

  it("is loading while the session loads", async () => {
    mockUseSession.mockReturnValue({ session: null, isLoading: true } as never)

    const { result } = await render()
    expect(result.current.isLoading).toBe(true)
    expect(result.current.showMacros).toBe(false)
  })

  it("clears the old user's flags on a user switch and ignores a stale response", async () => {
    mockGetProfile.mockResolvedValueOnce(profile("user-1", true))
    mockGetIsCoach.mockResolvedValue(false)
    const { result, rerender } = await render()
    await waitFor(() => expect(result.current.showMacros).toBe(true))

    const slow = deferred<Profile>()
    mockGetProfile.mockReturnValueOnce(slow.promise)
    signedIn("user-2")
    await rerender({})
    expect(result.current.showMacros).toBe(false)
    expect(result.current.profile).toBeNull()

    // user-3 signs in before user-2's request ends; user-2's answer is dropped.
    mockGetProfile.mockResolvedValueOnce(profile("user-3", false))
    signedIn("user-3")
    await rerender({})
    await waitFor(() => expect(result.current.profile?.id).toBe("user-3"))

    await act(async () => slow.resolve(profile("user-2", true)))
    expect(result.current.profile?.id).toBe("user-3")
    expect(result.current.showMacros).toBe(false)
  })
})
