import { describe, expect, it } from "@jest/globals"
import { renderHook } from "@testing-library/react-native"
import { useIsMounted } from "./use-is-mounted"

describe("useIsMounted", () => {
  it("is true until the component unmounts", async () => {
    const { result, unmount } = await renderHook(() => useIsMounted())
    expect(result.current.current).toBe(true)

    await unmount()

    expect(result.current.current).toBe(false)
  })
})
