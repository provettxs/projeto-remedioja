import { Tabs } from "expo-router";

export default function TabsLayout() {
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
          title: "Início",
          // Garante que o botão da aba nativa não seja renderizado
          href: null,
        }}
      />
    </Tabs>
  );
}
