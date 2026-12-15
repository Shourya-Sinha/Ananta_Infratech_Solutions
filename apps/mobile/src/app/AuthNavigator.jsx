import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LoginScreen } from "@/features/auth/LoginScreen";
import { RegisterScreen } from "@/features/auth/RegisterScreen";
import { WelcomeScreen } from "@/features/guest/WelcomeScreen";
import { ContactAdminScreen } from "@/features/guest/ContactAdminScreen";
import { GuestTabs } from "./GuestTabs";
import { colors } from "@/theme";

const Stack = createNativeStackNavigator();

const headerOptions = (title) => ({
  headerShown: true,
  title,
  headerStyle: { backgroundColor: colors.surface },
  headerTitleStyle: { color: colors.graphite900, fontSize: 16, fontWeight: "700" },
  headerTintColor: colors.graphite900,
});

/**
 * Signed-out flow. Opens on the Welcome screen; guests can explore the
 * GuestTabs freely and are asked to sign in only for account features.
 */
export function AuthNavigator() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="GuestTabs" component={GuestTabs} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} options={headerOptions("Create account")} />
      <Stack.Screen name="ContactAdmin" component={ContactAdminScreen} options={headerOptions("Message Super Admin")} />
    </Stack.Navigator>
  );
}
