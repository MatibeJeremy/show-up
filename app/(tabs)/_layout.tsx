import { Tabs, router, usePathname } from "expo-router";
import { FloatingTabBar, type TabKey } from "../../components/FloatingTabBar";

export default function TabsLayout() {
  const pathname = usePathname();
  const activeTab = (pathname.split("/")[1] || "stats") as TabKey;

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => (
        <FloatingTabBar
          activeTab={activeTab}
          onSelectTab={(tab) =>
            router.navigate(tab === "stats" ? "/" : `/${tab}`)
          }
          onCenterPress={() => router.push("/workout")}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="circle/index" />
      <Tabs.Screen name="ranks/index" />
      <Tabs.Screen name="badges/index" />
    </Tabs>
  );
}
