import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Esta linha abaixo esconde a barra nativa que está duplicada
        tabBarStyle: { display: "none" },
      }}
    >
      <Tabs.Screen
        name="TelaIdoso"
        options={{
          title: t("tabs.inicio"),
          // Garante que o botão da aba nativa não seja renderizado
          href: null,
        }}
      />
    </Tabs>
  );
}
