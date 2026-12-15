import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card, Badge } from "@/components/ui";
import { StatTile, MenuRow, SectionTitle } from "@/components/design";
import { SmallLogo } from "@/components/BrandLogo";
import { WebsiteButton } from "@/components/WebsiteButton";
import { BrandFooter } from "@/components/BrandFooter";
import { usePublicAnnouncements } from "./api";
import { COMPANY } from "@/content/companyInfo";
import { colors, spacing, radius, gradients, shadow } from "@/theme";
import { useAccent } from "@/stores/prefsStore";
import LinearGradient from "react-native-linear-gradient";

const LOCKED_FEATURES = [
  { icon: "calendar-outline", label: "My attendance", sub: "Every day present, absent or half-day" },
  { icon: "wallet-outline", label: "My salary", sub: "Exact to the paisa, updated live" },
  { icon: "cash-outline", label: "Advance & kharchi", sub: "Request money and track it" },
  { icon: "id-card-outline", label: "Documents & ID card", sub: "Upload and view your papers" },
  { icon: "megaphone-outline", label: "Notices & inbox", sub: "Super Admin broadcasts and alerts" },
];

const STEPS = [
  ["Register", "Sign up with your mobile number and verify with OTP."],
  ["Get placed", "Your manager adds you to a site and marks your attendance."],
  ["Track pay", "Your daily wage, advances and salary update in the app."],
];

const CERTS = ["ISO 9001", "ISO 45001", "ISO 14001", "BOCW & PF/ESIC"];

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Guest Home: story, live Super Admin notice, stats, locked features, and quick links. */
export function GuestHomeScreen({ navigation }) {
  const { data: notices = [] } = usePublicAnnouncements();
  const accent = useAccent();
  const latest = notices[0];
  const goSignIn = () => navigation.navigate("Login");

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <SmallLogo size={30} />
          <Text style={styles.brandText}>Ananta Infratech</Text>
        </View>
        <Pressable onPress={goSignIn} style={[styles.signIn, { backgroundColor: accent.main }]} accessibilityRole="button">
          <Text style={styles.signInText}>Sign in</Text>
        </Pressable>
      </View>

      {latest && (
        <Animated.View entering={FadeInDown.duration(320)}>
          <Card style={styles.notice}>
            <View style={styles.noticeHead}>
              <Ionicons name="megaphone" size={16} color={colors.gold} />
              <Text style={styles.noticeLabel}>Notice from Super Admin</Text>
              {latest.pinned && <Badge label="Pinned" tone="amber" />}
            </View>
            <Text style={styles.noticeTitle}>{latest.title}</Text>
            <Text style={styles.noticeBody}>{latest.body}</Text>
            <Text style={styles.noticeDate}>{formatDate(latest.createdAt)}</Text>
          </Card>
        </Animated.View>
      )}

      <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Text style={styles.heroKicker}>Construction + digital technology</Text>
        <Text style={styles.heroTitle}>We make ambitious places possible.</Text>
        <Text style={styles.heroBody}>
          Founded in {COMPANY.founded}. Eight Indian states, one standard: own the outcome, say the difficult thing early.
        </Text>
        <View style={styles.certRow}>
          {CERTS.map((c) => (
            <View key={c} style={styles.certChip}>
              <Ionicons name="checkmark-circle" size={12} color={colors.tealBright} />
              <Text style={styles.certText}>{c}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.statsRow}>
        {COMPANY.stats.slice(0, 2).map((s, i) => (
          <View key={s.label} style={{ flex: 1 }}>
            <StatTile label={s.label} value={s.value} icon={s.icon} tint={i ? colors.gold : colors.tealBright} delay={80 * i} />
          </View>
        ))}
      </View>
      <View style={styles.statsRow}>
        {COMPANY.stats.slice(2).map((s, i) => (
          <View key={s.label} style={{ flex: 1 }}>
            <StatTile label={s.label} value={s.value} icon={s.icon} tint={i ? colors.sky : colors.violet} delay={160 + 80 * i} />
          </View>
        ))}
      </View>

      <SectionTitle>Explore</SectionTitle>
      <Card>
        <MenuRow icon="pricetags-outline" tint={colors.amber} label="Daily wage rates" sub="Trades, skills and indicative pay" onPress={() => navigation.navigate("GuestTabs", { screen: "Wages" })} />
        <MenuRow icon="time-outline" tint={colors.teal} label="Our history" sub="From 2016 to today" onPress={() => navigation.navigate("GuestTabs", { screen: "Company", params: { screen: "CompanyHistory" } })} />
        <MenuRow icon="business-outline" tint={colors.sky} label="Company profile" sub="Services, certifications, contact" onPress={() => navigation.navigate("GuestTabs", { screen: "Company", params: { screen: "CompanyProfile" } })} />
        <MenuRow icon="chatbubble-ellipses-outline" tint={colors.violet} label="Message Super Admin" sub="Ask about login, registration or pay" onPress={() => navigation.navigate("ContactAdmin", {})} chevron />
      </Card>

      <SectionTitle>Unlock after sign-in</SectionTitle>
      <Card>
        {LOCKED_FEATURES.map((f) => (
          <MenuRow key={f.label} icon={f.icon} tint={colors.graphite500} label={f.label} sub={f.sub} onPress={goSignIn} chevron={false} />
        ))}
        <Pressable onPress={goSignIn} style={[styles.unlockBtn, { backgroundColor: accent.main }]} accessibilityRole="button">
          <Ionicons name="lock-open-outline" size={16} color={colors.white} />
          <Text style={styles.unlockText}>Sign in to unlock everything</Text>
        </Pressable>
      </Card>

      <SectionTitle>How it works</SectionTitle>
      <Card>
        {STEPS.map(([title, body], i) => (
          <View key={title} style={styles.step}>
            <View style={[styles.stepNum, { backgroundColor: accent.main }]}>
              <Text style={styles.stepNumText}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>{title}</Text>
              <Text style={styles.stepBody}>{body}</Text>
            </View>
          </View>
        ))}
      </Card>

      <WebsiteButton style={{ marginTop: spacing.lg }} />
      <BrandFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: 120 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandText: { fontSize: 16, fontWeight: "800", color: colors.graphite900 },
  signIn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill },
  signInText: { color: colors.white, fontWeight: "800", fontSize: 13 },
  notice: { borderLeftWidth: 4, borderLeftColor: colors.gold, marginBottom: spacing.lg },
  noticeHead: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  noticeLabel: { flex: 1, fontSize: 12, fontWeight: "800", color: colors.amber600, textTransform: "uppercase", letterSpacing: 0.5 },
  noticeTitle: { fontSize: 15, fontWeight: "800", color: colors.graphite900 },
  noticeBody: { fontSize: 13, color: colors.graphite700, marginTop: 4, lineHeight: 18 },
  noticeDate: { fontSize: 11, color: colors.graphite300, marginTop: 6 },
  hero: { borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.md, ...shadow.lifted },
  heroKicker: { color: colors.gold, fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1 },
  heroTitle: { color: colors.white, fontSize: 22, fontWeight: "800", marginTop: 6, letterSpacing: -0.3 },
  heroBody: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 8, lineHeight: 19 },
  certRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: spacing.md },
  certChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  certText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.sm },
  unlockBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: radius.pill, paddingVertical: 13, marginTop: spacing.md },
  unlockText: { color: colors.white, fontWeight: "800", fontSize: 14 },
  step: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stepNumText: { color: colors.white, fontWeight: "800" },
  stepTitle: { fontSize: 14, fontWeight: "800", color: colors.graphite900 },
  stepBody: { fontSize: 12, color: colors.graphite500, marginTop: 2, lineHeight: 17 },
});
