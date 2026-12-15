import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Card, ScreenHeader } from "@/components/ui";
import { MenuRow, SectionTitle } from "@/components/design";
import { BrandFooter } from "@/components/BrandFooter";
import { WebsiteButton, openWebsite } from "@/components/WebsiteButton";
import { GuestHomeButton } from "./GuestHomeButton";
import { APP_VERSION } from "@/lib/version";
import { COMPANY } from "@/content/companyInfo";
import { useAuthStore } from "@/stores/authStore";
import { ACCENTS, usePrefsStore, useAccent } from "@/stores/prefsStore";
import { colors, spacing, radius, shadow } from "@/theme";
import * as Haptics from "@/lib/haptics";

/** App settings. Available to guests and signed-in users. */
export function SettingsScreen({ navigation }) {
  const accent = useAccent();
  const accentKey = usePrefsStore((s) => s.accentKey);
  const setAccent = usePrefsStore((s) => s.setAccent);
  const signedIn = !!useAuthStore((s) => s.accessToken);

  const pick = (key) => {
    Haptics.selectionAsync().catch(() => {});
    setAccent(key);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {!signedIn && navigation && <GuestHomeButton navigation={navigation} />}
      <ScreenHeader title="Settings" subtitle="Personalise how the app looks" />

      <SectionTitle>Look & colour</SectionTitle>
      <Card>
        <Text style={styles.label}>Accent colour</Text>
        <Text style={styles.hint}>Used on the tab bar, main buttons and highlights. Saved on this phone.</Text>
        <View style={styles.swatchRow}>
          {Object.entries(ACCENTS).map(([key, a]) => {
            const selected = key === accentKey;
            return (
              <Pressable
                key={key}
                onPress={() => pick(key)}
                style={[styles.swatch, selected && { borderColor: a.main }]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${a.label} accent`}
              >
                <View style={[styles.swatchDot, { backgroundColor: a.main }]}>
                  {selected && <Ionicons name="checkmark" size={16} color={colors.white} />}
                </View>
                <Text style={[styles.swatchLabel, selected && { color: a.main }]}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { marginTop: spacing.lg }]}>Preview</Text>
        <View style={styles.preview}>
          {["Home", "Wages", "Company", "Settings"].map((t, i) => (
            <View key={t} style={[styles.previewTab, i === 3 && { backgroundColor: accent.main }]}>
              <Text style={[styles.previewText, i === 3 && { color: colors.white }]}>{t}</Text>
            </View>
          ))}
        </View>
      </Card>

      <SectionTitle>Notices & alerts</SectionTitle>
      <Card>
        <View style={styles.infoRow}>
          <Ionicons name="megaphone-outline" size={20} color={accent.main} />
          <Text style={styles.infoText}>
            Super Admin notices reach every user as a notification. Signed-in users also get personal alerts (salary,
            advances, leave) with a pop-up while the app is open.
          </Text>
        </View>
      </Card>

      {signedIn && (
        <>
          <SectionTitle>Security</SectionTitle>
          <Card>
            <MenuRow icon="lock-closed-outline" tint={colors.amber} label="App lock" sub="PIN or fingerprint for salary and finance" onPress={() => navigation.navigate("AppLock")} />
          </Card>
        </>
      )}

      <SectionTitle>Help & about</SectionTitle>
      <Card>
        <MenuRow icon="chatbubble-ellipses-outline" tint={colors.violet} label="Message Super Admin" sub="Login, registration or pay questions" onPress={() => navigation.navigate("ContactAdmin", {})} />
        <MenuRow icon="mail-outline" tint={colors.sky} label="Email support" sub={COMPANY.email} onPress={() => Linking.openURL(`mailto:${COMPANY.email}`).catch(() => {})} chevron={false} />
        <MenuRow icon="globe-outline" tint={colors.teal} label="Visit our website" sub="anantainfratechsolutions.com" onPress={openWebsite} />
        <MenuRow icon="information-circle-outline" tint={colors.graphite500} label="App version" sub={`Ananta Infratech ${APP_VERSION}`} chevron={false} />
      </Card>

      <WebsiteButton style={{ marginTop: spacing.lg }} />
      <BrandFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: 120 },
  label: { fontSize: 14, fontWeight: "800", color: colors.graphite900 },
  hint: { fontSize: 12, color: colors.graphite500, marginTop: 2, marginBottom: spacing.md },
  swatchRow: { flexDirection: "row", gap: spacing.sm },
  swatch: {
    flex: 1, alignItems: "center", paddingVertical: spacing.md, borderRadius: radius.lg,
    borderWidth: 2, borderColor: colors.steel200, backgroundColor: colors.surface,
  },
  swatchDot: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  swatchLabel: { fontSize: 12, fontWeight: "700", color: colors.graphite700, marginTop: 6 },
  preview: { flexDirection: "row", backgroundColor: colors.navy, borderRadius: radius.xl, padding: 6, marginTop: spacing.sm, ...shadow.soft },
  previewTab: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: radius.pill },
  previewText: { fontSize: 11, fontWeight: "700", color: colors.graphite300 },
  infoRow: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  infoText: { flex: 1, fontSize: 13, color: colors.graphite700, lineHeight: 19 },
});
