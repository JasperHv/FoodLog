import { describe, expect, it, jest } from "@jest/globals"
import { render, screen } from "@testing-library/react-native"
// Not under app/: a spec file inside app/ would become a route.
import SettingsScreen from "../app/(app)/settings"

// The real client needs native storage.
jest.mock("@lib/supabase/client", () => ({ supabase: { auth: {} } }))
jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: { version: "1.2.3" } },
}))
// Shows the interpolated version, so the test sees what the screen passes in.
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { version?: string }) =>
      options?.version ? `${key} ${options.version}` : key,
  }),
}))
// The alias is not mapped in the jest config, so the button is a virtual stub.
jest.mock(
  "@components/ui/buttons/Button",
  () => {
    const { Text } = require("react-native")
    return {
      Button: ({ children }: { children: string }) => <Text>{children}</Text>,
    }
  },
  { virtual: true },
)

describe("SettingsScreen", () => {
  it("shows the app version from the app config", async () => {
    await render(<SettingsScreen />)

    expect(screen.getByText("profile.version 1.2.3")).toBeTruthy()
  })
})
