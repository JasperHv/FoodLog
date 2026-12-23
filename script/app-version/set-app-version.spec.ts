import { describe, expect, it } from "@jest/globals"
import { setAppVersion } from "./set-app-version.cjs"

const APP_JSON = `{
  "expo": {
    "name": "FoodLog",
    "version": "0.0.1",
    "plugins": [
      "expo-router",
      ["expo-splash-screen", { "backgroundColor": "#208AEF" }]
    ]
  }
}
`

describe("setAppVersion", () => {
  it("replaces the version and leaves every other byte alone", () => {
    expect(setAppVersion(APP_JSON, "1.0.0")).toBe(
      APP_JSON.replace('"0.0.1"', '"1.0.0"'),
    )
  })

  it("accepts a prerelease version", () => {
    expect(setAppVersion(APP_JSON, "1.1.0-beta.2")).toContain(
      '"version": "1.1.0-beta.2"',
    )
  })

  it("rejects a version that is not semver", () => {
    expect(() => setAppVersion(APP_JSON, "v1.0.0")).toThrow("Not a semantic")
    expect(() => setAppVersion(APP_JSON, "1.0")).toThrow("Not a semantic")
  })

  it("throws when there is no version", () => {
    expect(() => setAppVersion('{ "expo": {} }', "1.0.0")).toThrow("found 0")
  })

  it("throws when there is more than one version", () => {
    const twice = APP_JSON.replace('"name"', '"version": "9.9.9", "name"')
    expect(() => setAppVersion(twice, "1.0.0")).toThrow("found 2")
  })
})
