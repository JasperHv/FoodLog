import Constants from "expo-constants"

const productBaseUrl = process.env.EXPO_PUBLIC_OPEN_FOOD_FACTS_URL
const searchBaseUrl = process.env.EXPO_PUBLIC_OPEN_FOOD_FACTS_SEARCH_URL
const contact = process.env.EXPO_PUBLIC_OPEN_FOOD_FACTS_CONTACT

if (!productBaseUrl || !searchBaseUrl || !contact) {
  throw new Error("Open Food Facts URL(s) and/or contact are missing")
}

const AppName = "FoodLog"
const version = Constants.expoConfig?.version ?? "unknown"
// Open Food Facts asks for "AppName/Version (ContactEmail)".
const USER_AGENT = `${AppName}/${version} (${contact})`

// fetch has no built-in timeout, and a hung request on a phone is worse than a failed one.
const TIMEOUT_MS = 10_000

type Host = "product" | "search"

/**
 * Sends a GET request to Open Food Facts with our User-Agent and a timeout.
 * It returns the raw Response on purpose: deciding what a 404 means
 * (null for "product not found", an error for everything else) belongs to
 * the api functions, not to the client.
 */
export async function openFoodFactsClient(
  host: Host,
  path: string,
  params: Record<string, string> = {},
): Promise<Response> {
  const baseUrl = host === "product" ? productBaseUrl : searchBaseUrl
  const url = new URL(path, baseUrl)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}
