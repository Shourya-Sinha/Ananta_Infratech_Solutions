import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "@/components/ui";
import { WideLogo } from "@/components/BrandLogo";
import { WebsiteButton, openWebsite } from "@/components/WebsiteButton";
import { BrandFooter } from "@/components/BrandFooter";
import { Linking } from "react-native";
import { GuestHomeButton } from "./GuestHomeButton";
import { COMPANY } from "@/content/companyInfo";
import { colors, spacing, radius, shadow } from "@/theme";
import { useAccent } from "@/stores/prefsStore";

function Page({ children, navigation }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {navigation && <GuestHomeButton navigation={navigation} />}
      {children}
    </ScrollView>
  );
}

/** Company hub: two big entries (History, Profile) plus quick contact actions. */
export function CompanyHubScreen({ navigation }) {
  const accent = useAccent();
  const tiles = [
    { icon: "time-outline", title: "Our history", sub: "From 2016 to today", to: "CompanyHistory", tint: colors.teal },
    { icon: "business-outline", title: "Company profile", sub: "Services, certifications, office", to: "CompanyProfile", tint: colors.sky },
  ];
  return (
    <Page navigation={navigation}>
      <View style={styles.hero}>
        <WideLogo width={210} />
        <Text style={styles.heroText}>{COMPANY.tagline}</Text>
      </View>

      {tiles.map((t, i) => (
        <Animated.View key={t.to} entering={FadeInDown.delay(i * 90).duration(320)}>
          <Pressable onPress={() => navigation.navigate(t.to)} style={styles.bigTile} accessibilityRole="button">
            <View style={[styles.bigIcon, { backgroundColor: `${t.tint}1A` }]}>
              <Ionicons name={t.icon} size={24} color={t.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bigTitle}>{t.title}</Text>
              <Text style={styles.bigSub}>{t.sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.graphite300} />
          </Pressable>
        </Animated.View>
      ))}

      <Card style={{ marginTop: spacing.md }}>
        <Pressable style={styles.linkRow} onPress={() => Linking.openURL(`mailto:${COMPANY.email}`).catch(() => {})} accessibilityRole="link">
          <Ionicons name="mail-outline" size={18} color={accent.main} />
          <Text style={styles.linkText}>{COMPANY.email}</Text>
        </Pressable>
        <Pressable style={styles.linkRow} onPress={() => navigation.navigate("ContactAdmin", {})} accessibilityRole="button">
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={accent.main} />
          <Text style={styles.linkText}>Message Super Admin</Text>
        </Pressable>
        <Pressable style={styles.linkRow} onPress={openWebsite} accessibilityRole="link">
          <Ionicons name="globe-outline" size={18} color={accent.main} />
          <Text style={styles.linkText}>{COMPANY.website.replace("https://", "")}</Text>
        </Pressable>
      </Card>

      <WebsiteButton style={{ marginTop: spacing.lg }} />
      <BrandFooter />
    </Page>
  );
}

/** Company history as a vertical timeline. Facts come from company-info content. */
export function CompanyHistoryScreen({ navigation }) {
  const accent = useAccent();
  return (
    <Page navigation={navigation}>
      <Text style={styles.pageTitle}>Our history</Text>
      <Text style={styles.pageSub}>Nine years of building, one standard.</Text>
      <View style={styles.timeline}>
        {COMPANY.history.map((item, i) => (
          <Animated.View key={item.title} entering={FadeInDown.delay(i * 100).duration(320)} style={styles.item}>
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: accent.main }]} />
              {i < COMPANY.history.length - 1 && <View style={styles.line} />}
            </View>
            <View style={styles.itemBody}>
              <Text style={[styles.year, { color: accent.main }]}>{item.year}</Text>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemText}>{item.body}</Text>
            </View>
          </Animated.View>
        ))}
      </View>
      <Card style={{ marginTop: spacing.md }}>
        <Text style={styles.sectionHead}>Our values</Text>
        {COMPANY.values.map((v) => (
          <View key={v} style={styles.valueRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.tealBright} />
            <Text style={styles.valueText}>{v}</Text>
          </View>
        ))}
      </Card>
      <WebsiteButton style={{ marginTop: spacing.lg }} />
    </Page>
  );
}

/** Company profile: who we are, what we build, certifications, and contact. */
export function CompanyProfileScreen({ navigation }) {
  return (
    <Page navigation={navigation}>
      <View style={styles.hero}>
        <WideLogo width={200} />
        <Text style={styles.heroName}>{COMPANY.name}</Text>
        <Text style={styles.heroText}>
          Founded {COMPANY.founded} · {COMPANY.office}
        </Text>
      </View>

      <View style={styles.statGrid}>
        {COMPANY.stats.map((s) => (
          <View key={s.label} style={styles.statBox}>
            <Ionicons name={s.icon} size={18} color={colors.teal} />
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Card>
        <Text style={styles.sectionHead}>Construction</Text>
        {COMPANY.construction.map((s) => (
          <Bullet key={s} text={s} />
        ))}
      </Card>
      <Card style={{ marginTop: spacing.md }}>
        <Text style={styles.sectionHead}>Digital</Text>
        {COMPANY.digital.map((s) => (
          <Bullet key={s} text={s} />
        ))}
      </Card>
      <Card style={{ marginTop: spacing.md }}>
        <Text style={styles.sectionHead}>Certifications & compliance</Text>
        {COMPANY.certifications.map((s) => (
          <Bullet key={s} text={s} icon="ribbon-outline" />
        ))}
      </Card>

      <WebsiteButton style={{ marginTop: spacing.lg }} />
      <BrandFooter />
    </Page>
  );
}

function Bullet({ text, icon = "checkmark-circle-outline" }) {
  return (
    <View style={styles.bullet}>
      <Ionicons name={icon} size={16} color={colors.teal} />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: 120 },
  hero: { alignItems: "center", marginBottom: spacing.lg },
  heroName: { fontSize: 18, fontWeight: "800", color: colors.graphite900, marginTop: spacing.sm },
  heroText: { fontSize: 13, color: colors.graphite500, marginTop: 4, textAlign: "center" },
  bigTile: {
    flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: colors.surface,
    borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, ...shadow.soft,
  },
  bigIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  bigTitle: { fontSize: 16, fontWeight: "800", color: colors.graphite900 },
  bigSub: { fontSize: 12, color: colors.graphite500, marginTop: 2 },
  linkRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 10 },
  linkText: { fontSize: 14, fontWeight: "600", color: colors.graphite900 },
  pageTitle: { fontSize: 24, fontWeight: "800", color: colors.graphite900, letterSpacing: -0.3 },
  pageSub: { fontSize: 13, color: colors.graphite500, marginTop: 4, marginBottom: spacing.lg },
  timeline: { paddingLeft: 4 },
  item: { flexDirection: "row", gap: spacing.md },
  rail: { alignItems: "center", width: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  line: { flex: 1, width: 2, backgroundColor: colors.steel200, marginVertical: 4 },
  itemBody: { flex: 1, paddingBottom: spacing.lg },
  year: { fontSize: 12, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.6 },
  itemTitle: { fontSize: 15, fontWeight: "800", color: colors.graphite900, marginTop: 2 },
  itemText: { fontSize: 13, color: colors.graphite700, marginTop: 4, lineHeight: 19 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  valueText: { fontSize: 13, color: colors.graphite900, fontWeight: "600" },
  sectionHead: { fontSize: 14, fontWeight: "800", color: colors.graphite900, marginBottom: 6 },
  statGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md },
  statBox: {
    width: "48%", backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, ...shadow.soft,
  },
  statValue: { fontSize: 20, fontWeight: "800", color: colors.graphite900, marginTop: 6 },
  statLabel: { fontSize: 11, color: colors.graphite500, marginTop: 2, fontWeight: "600" },
  bullet: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 8 },
  bulletText: { flex: 1, fontSize: 13, color: colors.graphite700, lineHeight: 18 },
});
