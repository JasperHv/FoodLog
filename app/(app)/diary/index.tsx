import { OffPlayground } from "@components/dev/OffPlayground"
import { Button } from "@components/ui/buttons/Button"
import { useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import { Platform, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

// NativeTabs extends content behind the native tab bar (for translucency).
// These heights are stable platform spec values (iOS since iOS 7, Android Material).
const TAB_BAR_HEIGHT = Platform.select({ ios: 49, default: 56 })

export default function DiaryScreen() {
  const { t } = useTranslation()
  const { navigate } = useRouter()
  const { top, bottom } = useSafeAreaInsets()

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <Text style={styles.title}>{t("diary.title")}</Text>
      <Text style={styles.subtitle}>{t("diary.description")}</Text>
      {__DEV__ && <OffPlayground />}
      <View style={[styles.fab, { bottom: bottom + TAB_BAR_HEIGHT + 16 }]}>
        <Button
          accessibilityLabel={t("diary.addFood")}
          icon="plus"
          // @ts-expect-error – route is typed once food-search.tsx exists (step 3)
          onPress={() => navigate("/(app)/diary/food-search")}
          variant="secondary"
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#888", marginTop: 4 },
  fab: { position: "absolute", right: 24 },
})
