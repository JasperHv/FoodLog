import { StyleSheet, Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Home() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>FoodLog</Text>
      <Text style={styles.subtitle}>Nothing logged yet.</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#888", marginTop: 4 },
})
