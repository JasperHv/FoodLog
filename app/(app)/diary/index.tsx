import { OffPlayground } from "@components/dev/OffPlayground"
import { Button } from "@components/ui/buttons/Button"
import { useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { SafeAreaView } from "react-native-screens/experimental"

export default function DiaryScreen() {
  const { t } = useTranslation()
  const { navigate } = useRouter()
  const { top } = useSafeAreaInsets()

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <Text style={styles.title}>{t("diary.title")}</Text>
      <Text style={styles.subtitle}>{t("diary.description")}</Text>
      {__DEV__ && <OffPlayground />}
      {/* NativeTabs draws the tab bar over the content. This SafeAreaView reads
          the insets of its own native view, which include the tab bar, so the
          button sits above it without hardcoded heights. */}
      <SafeAreaView
        edges={{ bottom: true }}
        pointerEvents="box-none"
        style={styles.fabLayer}
      >
        <Button
          accessibilityLabel={t("diary.addFood")}
          icon="plus"
          onPress={() => navigate("/(app)/diary/food-search")}
          variant="secondary"
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#888", marginTop: 4 },
  fabLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 16,
  },
})
