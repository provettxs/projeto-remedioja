import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  notificacoesNaoLidas?: number;
};

const TABS = [
  {
    label: "Início",
    icon: "home" as const,
    iconActive: "home" as const,
    route: "/tabs/TelaIdoso",
  },
  {
    label: "Farmácias",
    icon: "storefront" as const,
    iconActive: "storefront" as const,
    route: "/farmacias",
  },
  {
    label: "Alertas",
    icon: "notifications" as const,
    iconActive: "notifications" as const,
    route: "/notificacoes",
  },
  {
    label: "Config.",
    icon: "settings" as const,
    iconActive: "settings" as const,
    route: "/configuracoes",
  },
];

export default function BarraNavegacao({ notificacoesNaoLidas = 0 }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const ativo = pathname === tab.route;
        return (
          <TouchableOpacity
            key={tab.route}
            style={styles.tab}
            onPress={() => router.push(tab.route as any)}
            activeOpacity={0.7}
          >
            <View style={styles.iconWrapper}>
              <Ionicons
                name={ativo ? tab.iconActive : tab.icon}
                size={24}
                color={ativo ? "#004080" : "#8E8E93"}
              />
              {tab.route === "/notificacoes" && notificacoesNaoLidas > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {notificacoesNaoLidas > 9
                      ? "9+"
                      : String(notificacoesNaoLidas)}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, ativo && styles.labelAtivo]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E0E4EC",
    paddingTop: 8,
    paddingBottom: 30,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    position: "relative",
    marginBottom: 3,
  },
  label: {
    fontSize: 11,
    color: "#8E8E93",
  },
  labelAtivo: {
    color: "#004080",
    fontWeight: "bold",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -10,
    backgroundColor: "#FF3B30",
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
});
