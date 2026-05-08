import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="TelaIdoso" options={{ title: "Início" }} />
      {/* Certifique-se de que os arquivos abaixo estejam DENTRO da pasta tabs */}
    </Tabs>
  );
}
