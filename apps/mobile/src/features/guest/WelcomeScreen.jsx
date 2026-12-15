import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import Animated, { FadeIn, FadeInDown, FadeInUp } from "react-native-reanimated";
import { Button } from "@/components/ui";
import { GlowSmallLogo } from "@/components/BrandLogo";
import { GlowBlob } from "@/components/GlowBlob";
import { WebsiteButton } from "@/components/WebsiteButton";
import { BrandFooter } from "@/components/BrandFooter";
import { colors, gradients, spacing, radius, shadow, motion } from "@/theme";
import { COMPANY } from "@/content/companyInfo";

const HIGHLIGHTS = [
  { icon: "calendar-outline", title: "Live attendance", body: "Your present and absent days, always up to date." },
  { icon: "wallet-outline", title: "Exact-paise salary", body: "Every rupee and paisa explained, day by day." },
  { icon: "cash-outline", title: "Advance & kharchi", body: "Request money from the app and track its status." },
  { icon: "notifications-outline", title: "Instant notices", body: "Official updates from Super Admin, right on your phone." },
];

/** First screen on launch: the company story, then the way in (Get started or Sign in). */
export function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.container}>
      <GlowBlob size={280} color="rgba(62,124,177,0.30)" drift={30} style={{ top: -90, right: -80 }} />
      <GlowBlob size={200} color="rgba(232,163,61,0.22)" drift={-22} duration={6400} delay={600} style={{ bottom: 40, left: -70 }} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(motion.slow)} style={styles.hero}>
          <GlowSmallLogo size={104} />
          <Text style={styles.title}>{COMPANY.shortName}</Text>
          <Text style={styles.tagline}>{COMPANY.tagline}</Text>
          <View style={styles.pillRow}>
            {[`Since ${COMPANY.founded}`, "8 states", "480+ people"].map((t) => (
              <View key={t} style={styles.pill}>
                <Text style={styles.pillText}>{t}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(150).duration(motion.slow)} style={styles.sectionLabel}>
          What you can do with the app
        </Animated.Text>
        {HIGHLIGHTS.map((item, i) => (
          <Animated.View key={item.title} entering={FadeInUp.delay(220 + i * 90).duration(motion.base)} style={styles.highlight}>
            <View style={styles.highlightIcon}>
              <Ionicons name={item.icon} size={20} color={colors.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.highlightTitle}>{item.title}</Text>
              <Text style={styles.highlightBody}>{item.body}</Text>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInUp.delay(640).duration(motion.slow)} style={styles.actions}>
          <Button title="Get started →" variant="accent" onPress={() => navigation.navigate("GuestTabs", { screen: "Home" })} />
          <Pressable
            onPress={() => navigation.navigate("Login")}
            style={styles.secondary}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>I already have an account · Sign in</Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate("Register")} accessibilityRole="button">
            <Text style={styles.registerText}>
              New worker? <Text style={styles.registerLink}>Register with your mobile →</Text>
            </Text>
          </Pressable>
          <WebsiteButton style={{ marginTop: spacing.lg }} />
        </Animated.View>

        <BrandFooter dark showMark={false} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, paddingTop: 72, paddingBottom: spacing.xxl },
  hero: { alignItems: "center", marginBottom: spacing.xl },
  title: { fontSize: 26, fontWeight: "800", color: colors.white, letterSpacing: -0.4, marginTop: spacing.md },
  tagline: { fontSize: 14, color: "rgba(255,255,255,0.75)", textAlign: "center", marginTop: 6, lineHeight: 20 },
  pillRow: { flexDirection: "row", gap: 8, marginTop: spacing.md, flexWrap: "wrap", justifyContent: "center" },
  pill: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  pillText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  sectionLabel: { color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", marginBottom: spacing.sm },
  highlight: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    backgroundColor: "rgba(255,255,255,0.08)", borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: "rgba(255,255,255,0.10)",
  },
  highlightIcon: {
    width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(232,163,61,0.18)",
  },
  highlightTitle: { color: colors.white, fontSize: 14, fontWeight: "800" },
  highlightBody: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 2, lineHeight: 17 },
  actions: { marginTop: spacing.lg, ...shadow.soft },
  secondary: {
    marginTop: spacing.md, paddingVertical: 14, borderRadius: radius.pill, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.28)",
  },
  secondaryText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  registerText: { color: "rgba(255,255,255,0.7)", textAlign: "center", marginTop: spacing.lg, fontSize: 13 },
  registerLink: { color: colors.gold, fontWeight: "800" },
});
