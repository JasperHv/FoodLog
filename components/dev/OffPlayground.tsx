import {
  getProductByBarcode,
  InvalidBarcodeError,
  InvalidSearchQueryError,
  searchProducts,
} from "@lib/open-food-facts/api"
import { productToFood } from "@lib/open-food-facts/api/mapper/products"
import { searchHitToFood } from "@lib/open-food-facts/api/mapper/search"
import { useHealth } from "@lib/open-food-facts/HealthProvider"
import { useState } from "react"
import { Button, ScrollView, StyleSheet, Text, TextInput } from "react-native"

// Dev only (rendered behind __DEV__): a throwaway panel to try the Open Food
// Facts client on a device. Strings are not translated on purpose.

function describeError(error: unknown): string {
  if (error instanceof InvalidBarcodeError) {
    return `Not a valid barcode: ${error.code}`
  }
  if (error instanceof InvalidSearchQueryError) {
    return `Search query not accepted: ${error.query}`
  }
  return error instanceof Error ? error.message : String(error)
}

export function OffPlayground() {
  const { product, search, refresh } = useHealth()
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [busy, setBusy] = useState(false)

  const run = async (task: () => Promise<unknown>) => {
    setBusy(true)
    try {
      setOutput(JSON.stringify(await task(), null, 2))
    } catch (error) {
      setOutput(describeError(error))
      refresh() // a failed request is a reason to re-check the servers
    } finally {
      setBusy(false)
    }
  }

  const lookUp = () =>
    run(async () => {
      const found = await getProductByBarcode(input.trim())
      if (!found) return "Not found"
      return productToFood(found) ?? "Product has no name"
    })

  const find = () =>
    run(async () => {
      const { hits, count } = await searchProducts(input)
      return { count, shown: hits.map(searchHitToFood) }
    })

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.status}>
        Open Food Facts: {product} · Search: {search}
      </Text>
      <TextInput
        style={styles.input}
        value={input}
        onChangeText={setInput}
        placeholder="Barcode or search text"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button title="Look up barcode" onPress={lookUp} disabled={busy} />
      <Button title="Search" onPress={find} disabled={busy} />
      <Text selectable style={styles.output}>
        {busy ? "Loading..." : output}
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { gap: 8, paddingVertical: 16 },
  status: { fontSize: 14, color: "#888" },
  input: { borderWidth: 1, borderColor: "#888", borderRadius: 6, padding: 8 },
  output: { fontFamily: "Courier", fontSize: 12 },
})
