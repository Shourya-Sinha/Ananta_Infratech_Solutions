import { Tab, makeStack, AppTabBar, tabScreenOptions } from "./tabNavigator";
import { GuestHomeScreen } from "@/features/guest/GuestHomeScreen";
import { WageRatesScreen } from "@/features/guest/WageRatesScreen";
import { CompanyHubScreen, CompanyHistoryScreen, CompanyProfileScreen } from "@/features/guest/CompanyScreens";
import { SettingsScreen } from "@/features/guest/SettingsScreen";

const HomeStack = makeStack([["GuestHome", GuestHomeScreen, "Home"]], "GuestHome");
const WagesStack = makeStack([["WageRates", WageRatesScreen, "Daily wage rates"]], "WageRates");
const CompanyStack = makeStack(
  [
    ["CompanyHub", CompanyHubScreen, "Company"],
    ["CompanyHistory", CompanyHistoryScreen, "Our history"],
    ["CompanyProfile", CompanyProfileScreen, "Company profile"],
  ],
  "CompanyHub"
);
const SettingsStack = makeStack([["AppSettings", SettingsScreen, "Settings"]], "AppSettings");

/** Guest (not signed in) app: Home · Wages · Company · Settings. Sign-in is one tap away. */
export function GuestTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions} tabBar={(props) => <AppTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: "Home" }} />
      <Tab.Screen name="Wages" component={WagesStack} options={{ tabBarLabel: "Wages" }} />
      <Tab.Screen name="Company" component={CompanyStack} options={{ tabBarLabel: "Company" }} />
      <Tab.Screen name="Settings" component={SettingsStack} options={{ tabBarLabel: "Settings" }} />
    </Tab.Navigator>
  );
}
