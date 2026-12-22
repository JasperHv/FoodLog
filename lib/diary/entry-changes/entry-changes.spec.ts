import { describe, expect, it, jest } from "@jest/globals"
import { notifyEntryChanged, subscribeToEntryChanges } from "./entry-changes"

describe("entry changes", () => {
  it("calls every subscriber", () => {
    const first = jest.fn()
    const second = jest.fn()
    const stopFirst = subscribeToEntryChanges(first)
    const stopSecond = subscribeToEntryChanges(second)

    notifyEntryChanged()

    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
    stopFirst()
    stopSecond()
  })

  it("stops calling a subscriber that unsubscribed", () => {
    const listener = jest.fn()
    subscribeToEntryChanges(listener)()

    notifyEntryChanged()

    expect(listener).not.toHaveBeenCalled()
  })
})
