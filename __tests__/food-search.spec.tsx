import { beforeEach, describe, expect, it, jest } from "@jest/globals"
import { useRecentFoods } from "@lib/hooks/use-recent-foods"
import { searchProducts } from "@lib/open-food-facts/api"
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
jest.mock("@lib/open-food-facts/api", () => ({
  searchProducts: jest.fn(),
  InvalidSearchQueryError: class extends Error {},
}))
// A hit is passed through as the food itself.
jest.mock("@lib/open-food-facts/api/mapper/search", () => ({
  searchHitToFood: (hit: unknown) => hit,
}))
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
// The alias is not mapped in the jest config, so the card is a virtual stub.
jest.mock(
  "@components/food/FoodSearchCard",
  () => {
    const { Text } = require("react-native")
    return {
      FoodSearchCard: ({ food }: { food: { name: string } }) => (
        <Text>{food.name}</Text>
      ),
    }
  },
  { virtual: true },
)

const mockUseRecent = jest.mocked(useRecentFoods)
const mockSearch = jest.mocked(searchProducts)

const food = (name: string) => ({ id: name, name, brand: null }) as Food

/** A promise the test resolves itself, to hold a search request open. */
function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const placeholder = "diary.search.placeholder"
const hits = (...names: string[]) => ({ hits: names.map(food) }) as never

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

beforeEach(() => {
  jest.resetAllMocks()
  mockUseRecent.mockReturnValue({
    foods: [food("Recent Nutella"), food("Recent Pasteli")],
    isLoading: false,
    error: null,
  })
})

describe("FoodSearchScreen reset-on-edit", () => {
  it("shows the recents first", async () => {
    await render(<FoodSearchScreen />)

    expect(screen.getByText("Recent Nutella")).toBeTruthy()
    expect(screen.getByText("Recent Pasteli")).toBeTruthy()
  })

  it("replaces the recents with the search results on submit", async () => {
    mockSearch.mockResolvedValue(hits("Found Pasta"))
    await render(<FoodSearchScreen />)

    await type("pasta")
    await submit()

    await waitFor(() => expect(screen.getByText("Found Pasta")).toBeTruthy())
    expect(screen.queryByText("Recent Nutella")).toBeNull()
  })

  it("goes back to the recents when the text is edited after a search", async () => {
    mockSearch.mockResolvedValue(hits("Found Pasta"))
    await render(<FoodSearchScreen />)
    await type("pasta")
    await submit()
    await waitFor(() => expect(screen.getByText("Found Pasta")).toBeTruthy())

    await type("pastel")

    expect(screen.queryByText("Found Pasta")).toBeNull()
    expect(screen.getByText("Recent Pasteli")).toBeTruthy()
    expect(screen.queryByText("Recent Nutella")).toBeNull() // filtered by "pastel"
  })

  it("shows all the recents again when the text is cleared", async () => {
    mockSearch.mockResolvedValue(hits("Found Pasta"))
    await render(<FoodSearchScreen />)
    await type("pasta")
    await submit()
    await waitFor(() => expect(screen.getByText("Found Pasta")).toBeTruthy())

    await type("")

    expect(screen.queryByText("Found Pasta")).toBeNull()
    expect(screen.getByText("Recent Nutella")).toBeTruthy()
    expect(screen.getByText("Recent Pasteli")).toBeTruthy()
  })

  it("does not let a response that was in flight land on the recents", async () => {
    const request = deferred<unknown>()
    mockSearch.mockReturnValue(request.promise as never)
    await render(<FoodSearchScreen />)
    await type("pasta")
    await submitWithoutWaiting()

    await type("pastel") // edit while the request is still running
    expect(screen.getByText("Recent Pasteli")).toBeTruthy()

    await act(async () => {
      request.resolve(hits("Found Pasta"))
    })

    expect(screen.queryByText("Found Pasta")).toBeNull()
    expect(screen.getByText("Recent Pasteli")).toBeTruthy()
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
    mockSearch.mockResolvedValue(hits("Found Pasta"))
    await render(<FoodSearchScreen />)
    await type("pasta")
    await submit()
    await waitFor(() => expect(screen.getByText("Found Pasta")).toBeTruthy())

    await type("pasta ")
    await submit()

    await waitFor(() => expect(mockSearch).toHaveBeenCalledTimes(2))
  })

  it("shows the no-match hint when no recent matches the text", async () => {
    await render(<FoodSearchScreen />)

    await type("zzz")

    expect(screen.getByText("diary.search.noRecentMatch")).toBeTruthy()
    expect(mockSearch).not.toHaveBeenCalled()
  })
})
