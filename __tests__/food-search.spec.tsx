import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useCustomFoods } from "@lib/hooks/use-custom-foods"
import { useRecentFoods } from "@lib/hooks/use-recent-foods"
import {
  InvalidSearchQueryError,
  searchProducts,
} from "@lib/open-food-facts/api"
import { useProfile } from "@lib/profile/ProfileProvider"
import type { Food } from "@lib/supabase/api"
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native"
// Not under app/: a spec file inside app/ would become a route.
import FoodSearchScreen from "../app/(app)/diary/food-search"

jest.mock("@lib/hooks/use-recent-foods", () => ({ useRecentFoods: jest.fn() }))
jest.mock("@lib/hooks/use-custom-foods", () => ({ useCustomFoods: jest.fn() }))
// The real provider pulls in the Supabase client, which needs native storage.
jest.mock("@lib/profile/ProfileProvider", () => ({ useProfile: jest.fn() }))
jest.mock("@lib/open-food-facts/api", () => ({
  searchProducts: jest.fn(),
  InvalidSearchQueryError: class extends Error {},
}))
// A hit is passed through as the food itself.
jest.mock("@lib/open-food-facts/api/mapper/search", () => ({
  searchHitToFood: (hit: unknown) => hit,
}))
const mockNavigate = jest.fn()
let mockParams: Record<string, string> = {}
// Virtual stub too: the row only needs its label and its press.
jest.mock(
  "@components/food/CreateCustomFoodRow",
  () => {
    const { Pressable, Text } = require("react-native")
    return {
      CreateCustomFoodRow: ({
        label,
        onPress,
      }: {
        label: string
        onPress: () => void
      }) => (
        <Pressable onPress={onPress}>
          <Text>{label}</Text>
        </Pressable>
      ),
    }
  },
  { virtual: true },
)
jest.mock("expo-router", () => ({
  useRouter: () => ({ navigate: mockNavigate }),
  useLocalSearchParams: () => mockParams,
}))
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
// The alias is not mapped in the jest config, so the card is a virtual stub.
jest.mock(
  "@components/food/FoodSearchCard",
  () => {
    const { Pressable, Text } = require("react-native")
    return {
      FoodSearchCard: ({
        food,
        showMacros,
        onPress,
      }: {
        food: { name: string }
        showMacros: boolean
        onPress: (food: { name: string }) => void
      }) => (
        <Pressable onPress={() => onPress(food)}>
          <Text>{food.name}</Text>
          <Text testID="show-macros">{String(showMacros)}</Text>
        </Pressable>
      ),
    }
  },
  { virtual: true },
)

const mockUseRecent = jest.mocked(useRecentFoods)
const mockUseCustom = jest.mocked(useCustomFoods)
const mockUseProfile = jest.mocked(useProfile)
const mockSearch = jest.mocked(searchProducts)

const food = (name: string, barcode: string | null = null) =>
  ({ id: name, name, brand: null, barcode }) as Food

/** A promise the test resolves itself, to hold a search request open. */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const placeholder = "diary.search.placeholder"
const hits = (...names: string[]) =>
  ({ hits: names.map((name) => food(name)) }) as never

const type = (text: string) =>
  fireEvent.changeText(screen.getByPlaceholderText(placeholder), text)
const submit = () =>
  fireEvent(screen.getByPlaceholderText(placeholder), "submitEditing")
/**
 * Submits without waiting for the search to end. `fireEvent` waits for the
 * handler's promise, which here is the request the test is holding open.
 */
const submitWithoutWaiting = () =>
  act(async () => {
    void submit()
  })

/** The food names on screen, in order. */
const listed = () =>
  screen.queryAllByText(/^(Recent|Found)/).map((node) => node.props.children)

beforeEach(() => {
  jest.resetAllMocks()
  mockParams = {}
  mockUseRecent.mockReturnValue({
    foods: [food("Recent Nutella", "111"), food("Recent Pasteli", "222")],
    isLoading: false,
    error: null,
  })
  mockUseProfile.mockReturnValue({ showMacros: true } as never)
  mockUseCustom.mockReturnValue({ foods: [], isLoading: false, error: null })
})

describe("FoodSearchScreen macros", () => {
  it("passes showMacros from the profile to every card", async () => {
    await render(<FoodSearchScreen />)

    expect(
      screen.getAllByTestId("show-macros").map((n) => n.props.children),
    ).toEqual(["true", "true"])
  })

  it("hides numbers on every card when the profile may not see them", async () => {
    mockUseProfile.mockReturnValue({ showMacros: false } as never)

    await render(<FoodSearchScreen />)

    expect(
      screen.getAllByTestId("show-macros").map((n) => n.props.children),
    ).toEqual(["false", "false"])
  })
})

describe("FoodSearchScreen recents", () => {
  it("shows the recents first", async () => {
    await render(<FoodSearchScreen />)

    expect(listed()).toEqual(["Recent Nutella", "Recent Pasteli"])
  })

  it("narrows the recents down while typing, without searching", async () => {
    await render(<FoodSearchScreen />)

    await type("pastel")

    expect(listed()).toEqual(["Recent Pasteli"])
    expect(mockSearch).not.toHaveBeenCalled()
  })

  it("shows the no-match hint when no recent matches the text", async () => {
    await render(<FoodSearchScreen />)

    await type("zzz")

    expect(screen.getByText("diary.search.noRecentMatch")).toBeTruthy()
    expect(mockSearch).not.toHaveBeenCalled()
  })
})

describe("FoodSearchScreen search results", () => {
  it("adds the search results below the matching recents", async () => {
    mockSearch.mockResolvedValue(hits("Found Pastel"))
    await render(<FoodSearchScreen />)

    await type("pastel")
    await submit()

    await waitFor(() =>
      expect(listed()).toEqual(["Recent Pasteli", "Found Pastel"]),
    )
  })

  it("does not list a result twice when its barcode is already a recent", async () => {
    mockSearch.mockResolvedValue({
      hits: [food("Found Pasteli again", "222"), food("Found Other", "999")],
    } as never)
    await render(<FoodSearchScreen />)

    await type("pastel")
    await submit()

    await waitFor(() =>
      expect(listed()).toEqual(["Recent Pasteli", "Found Other"]),
    )
  })

  it("keeps the recents when the text is edited after a search", async () => {
    mockSearch.mockResolvedValue(hits("Found Pastel"))
    await render(<FoodSearchScreen />)
    await type("pastel")
    await submit()
    await waitFor(() => expect(listed()).toHaveLength(2))

    await type("paste")

    expect(listed()).toEqual(["Recent Pasteli"])
  })

  it("shows all the recents again when the text is cleared", async () => {
    mockSearch.mockResolvedValue(hits("Found Pastel"))
    await render(<FoodSearchScreen />)
    await type("pastel")
    await submit()
    await waitFor(() => expect(listed()).toHaveLength(2))

    await type("")

    expect(listed()).toEqual(["Recent Nutella", "Recent Pasteli"])
  })

  it("does not let a response that was in flight land after an edit", async () => {
    const request = deferred<unknown>()
    mockSearch.mockReturnValue(request.promise as never)
    await render(<FoodSearchScreen />)
    await type("pastel")
    await submitWithoutWaiting()

    await type("paste") // edit while the request is still running
    expect(listed()).toEqual(["Recent Pasteli"])

    await act(async () => {
      request.resolve(hits("Found Pastel"))
    })

    expect(listed()).toEqual(["Recent Pasteli"])
  })

  it("does not search again while a search is running", async () => {
    mockSearch.mockReturnValue(new Promise(() => {}) as never)
    await render(<FoodSearchScreen />)
    await type("pasta")

    await submitWithoutWaiting()
    await submitWithoutWaiting()

    expect(mockSearch).toHaveBeenCalledTimes(1)
  })

  it("can search the same text again after an edit", async () => {
    mockSearch.mockResolvedValue(hits("Found Pastel"))
    await render(<FoodSearchScreen />)
    await type("pastel")
    await submit()
    await waitFor(() => expect(listed()).toHaveLength(2))

    await type("pastel ")
    await submit()

    await waitFor(() => expect(mockSearch).toHaveBeenCalledTimes(2))
  })
})

describe("FoodSearchScreen messages", () => {
  it("says nothing was found only when the whole list is empty", async () => {
    mockSearch.mockResolvedValue(hits())
    await render(<FoodSearchScreen />)

    await type("pastel")
    await submit()
    await waitFor(() => expect(mockSearch).toHaveBeenCalled())
    // A recent matches, so a "no results" message would be misleading.
    expect(screen.queryByText("diary.search.empty")).toBeNull()

    await type("zzz")
    await submit()
    await waitFor(() =>
      expect(screen.getByText("diary.search.empty")).toBeTruthy(),
    )
  })

  it("shows a failed search below the recents", async () => {
    mockSearch.mockRejectedValue(new Error("offline"))
    await render(<FoodSearchScreen />)

    await type("pastel")
    await submit()

    await waitFor(() =>
      expect(screen.getByText("diary.search.error")).toBeTruthy(),
    )
    expect(listed()).toEqual(["Recent Pasteli"])
  })

  it("shows the invalid query message for a rejected query", async () => {
    mockSearch.mockRejectedValue(new InvalidSearchQueryError("pastel"))
    await render(<FoodSearchScreen />)

    await type("pastel")
    await submit()

    await waitFor(() =>
      expect(screen.getByText("diary.search.queryError")).toBeTruthy(),
    )
  })

  it("allows another try after an error", async () => {
    mockSearch
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(hits("Found Pastel"))
    await render(<FoodSearchScreen />)
    await type("pastel")
    await submit()
    await waitFor(() =>
      expect(screen.getByText("diary.search.error")).toBeTruthy(),
    )

    await submit()

    await waitFor(() =>
      expect(listed()).toEqual(["Recent Pasteli", "Found Pastel"]),
    )
    expect(screen.queryByText("diary.search.error")).toBeNull()
  })
})

describe("FoodSearchScreen opening a food", () => {
  const custom = { id: "custom-1", name: "Recent Homemade", barcode: null } as Food

  it("opens a food with a barcode by its code", async () => {
    await render(<FoodSearchScreen />)

    await fireEvent.press(screen.getByText("Recent Nutella"))

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: "/(app)/diary/food-details",
      params: { code: "111" },
    })
  })

  it("opens a custom food, which has no barcode, by its id", async () => {
    mockUseRecent.mockReturnValue({
      foods: [custom],
      isLoading: false,
      error: null,
    })
    await render(<FoodSearchScreen />)

    await fireEvent.press(screen.getByText("Recent Homemade"))

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: "/(app)/diary/food-details",
      params: { foodId: "custom-1" },
    })
  })

  it("keeps the day and the meal the diary asked for", async () => {
    mockParams = { date: "2026-12-21", mealSlot: "lunch" }
    await render(<FoodSearchScreen />)

    await fireEvent.press(screen.getByText("Recent Pasteli"))

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: "/(app)/diary/food-details",
      params: { code: "222", date: "2026-12-21", mealSlot: "lunch" },
    })
  })
})

describe("FoodSearchScreen create row", () => {
  it("offers to create a custom food, also before anything is typed", async () => {
    await render(<FoodSearchScreen />)

    expect(screen.getByText("customFood.create")).toBeTruthy()
  })

  it("names the typed text in the row", async () => {
    await render(<FoodSearchScreen />)

    await type("  pastel ")

    expect(screen.getByText("customFood.createNamed")).toBeTruthy()
    expect(screen.queryByText("customFood.create")).toBeNull()
  })

  it("opens the form with the typed name and the day and meal", async () => {
    mockParams = { date: "2026-12-21", mealSlot: "lunch" }
    await render(<FoodSearchScreen />)
    await type("  pastel ")

    await fireEvent.press(screen.getByText("customFood.createNamed"))

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: "/(app)/diary/custom-food",
      params: { name: "pastel", date: "2026-12-21", mealSlot: "lunch" },
    })
  })

  it("opens the form without a name when nothing is typed", async () => {
    await render(<FoodSearchScreen />)

    await fireEvent.press(screen.getByText("customFood.create"))

    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: "/(app)/diary/custom-food",
      params: {},
    })
  })
})

describe("FoodSearchScreen custom foods", () => {
  const customFoods = [
    { id: "c1", name: "Recent Homemade soup", brand: null, barcode: null },
    { id: "c2", name: "Found Homemade bread", brand: null, barcode: null },
  ] as Food[]

  beforeEach(() => {
    mockUseCustom.mockReturnValue({
      foods: customFoods,
      isLoading: false,
      error: null,
    })
  })

  it("does not list the custom foods before anything is typed", async () => {
    await render(<FoodSearchScreen />)

    expect(listed()).toEqual(["Recent Nutella", "Recent Pasteli"])
  })

  it("lists the custom foods that match the text, after the recents, without searching", async () => {
    await render(<FoodSearchScreen />)

    await type("homemade")

    expect(listed()).toEqual(["Recent Homemade soup", "Found Homemade bread"])
    expect(mockSearch).not.toHaveBeenCalled()
  })

  it("puts the custom foods between the recents and the search results", async () => {
    mockSearch.mockResolvedValue(hits("Found Homemade jam"))
    await render(<FoodSearchScreen />)

    await type("homemade")
    await submit()

    await waitFor(() =>
      expect(listed()).toEqual([
        "Recent Homemade soup",
        "Found Homemade bread",
        "Found Homemade jam",
      ]),
    )
  })
})
