import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { Button, Card } from "@/components/ui";
import { toast } from "@/components/Toast";
import { useContactAdmin } from "./api";
import { CONTACT_TOPICS } from "@/features/guest/contactTopics";
import { GuestHomeButton } from "./GuestHomeButton";
import { colors, spacing, radius } from "@/theme";
import { useAccent } from "@/stores/prefsStore";

/**
 * "Message Super Admin" for people who cannot sign in yet. Login and register
 * screens pass the error text as `context`, so the admin sees what went wrong.
 */
export function ContactAdminScreen({ navigation, route }) {
  const accent = useAccent();
  const context = route?.params?.context ?? "";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState(context ? "LOGIN_PROBLEM" : "GENERAL");
  const [message, setMessage] = useState("");
  const contact = useContactAdmin();
  const pending = contact.isPending;

  const send = () => {
    contact.mutate(
      { name, phone, topic, message, context: context || undefined },
      {
        onSuccess: () => {
          // Clear only after the server confirms, so typed text is never lost on failure.
          setName("");
          setPhone("");
          setMessage("");
          toast.success("Message sent", "The Super Admin has been notified. We will contact you on your mobile number.");
        },
        onError: (e) => toast.error("Message not sent", e.message),
      }
    );
  };

  const ready = name.trim().length >= 2 && /^[6-9]\d{9}$/.test(phone) && message.trim().length >= 10;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.paper }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {navigation && <GuestHomeButton navigation={navigation} />}
        <Text style={styles.title}>Message Super Admin</Text>
        <Text style={styles.sub}>Trouble signing in, registering, or with your pay? Send us a message and we will get back to you.</Text>

        {!!context && (
          <Card style={styles.contextCard}>
            <Text style={styles.contextLabel}>Attached from the app</Text>
            <Text style={styles.contextText}>{context}</Text>
          </Card>
        )}

        <Card>
          <Text style={styles.label}>Your name</Text>
          <TextInput editable={!pending} style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Ravi Kumar" placeholderTextColor={colors.graphite300} />

          <Text style={styles.label}>Mobile number</Text>
          <TextInput editable={!pending} style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} placeholder="10-digit mobile number" placeholderTextColor={colors.graphite300} />

          <Text style={styles.label}>What is this about?</Text>
          <View style={styles.topics}>
            {Object.entries(CONTACT_TOPICS).map(([key, label]) => {
              const on = topic === key;
              return (
                <Pressable
                  key={key}
                  disabled={pending}
                  onPress={() => setTopic(key)}
                  style={[styles.chip, on && { backgroundColor: accent.main, borderColor: accent.main }]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[styles.chipText, on && { color: colors.white }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Message</Text>
          <TextInput
            editable={!pending}
            style={[styles.input, styles.textarea]}
            value={message}
            onChangeText={setMessage}
            multiline
            textAlignVertical="top"
            placeholder="Describe the problem, e.g. OTP not received on my number"
            placeholderTextColor={colors.graphite300}
          />

          <View style={{ marginTop: spacing.lg }}>
            <Button title={pending ? "Sending…" : "Send message"} variant="accent" onPress={send} disabled={!ready} loading={pending} />
          </View>
        </Card>

        <Text style={styles.footnote}>Please do not share your password here. Our team will never ask for it.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: 120 },
  title: { fontSize: 24, fontWeight: "800", color: colors.graphite900, letterSpacing: -0.3 },
  sub: { fontSize: 13, color: colors.graphite500, marginTop: 4, marginBottom: spacing.lg, lineHeight: 19 },
  contextCard: { backgroundColor: colors.amber50, marginBottom: spacing.md },
  contextLabel: { fontSize: 11, fontWeight: "800", color: colors.amber600, textTransform: "uppercase" },
  contextText: { fontSize: 13, color: colors.graphite900, marginTop: 4 },
  label: { fontSize: 13, fontWeight: "700", color: colors.graphite900, marginTop: spacing.md, marginBottom: 6 },
  input: {
    backgroundColor: colors.paper, borderRadius: radius.md, borderWidth: 1, borderColor: colors.steel200,
    paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 14, color: colors.graphite900,
  },
  textarea: { minHeight: 110 },
  topics: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.steel200, backgroundColor: colors.surface },
  chipText: { fontSize: 12, fontWeight: "700", color: colors.graphite700 },
  footnote: { fontSize: 11, color: colors.graphite500, textAlign: "center", marginTop: spacing.lg },
});
