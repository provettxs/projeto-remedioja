import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS = [
    {
        label: "Início",
        icon: "home" as const,
        iconActive: "home" as const,
        route: "/DadosPaciente", 
    },
    {
        label: "Config.",
        icon: "settings" as const,
        iconActive: "settings" as const,
        route: "/configuracoesCuidador",
    },
];


type Props = {
    onInicioPress?: () => void;
};

export default function BarraNavegacaoCuidador({ onInicioPress }: Props) {
    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingBottom: insets.bottom > 0 ? insets.bottom + 5 : 20 }]}>
            {TABS.map((tab) => {
                const ativo = pathname === tab.route;
                return (
                    <TouchableOpacity
                        key={tab.route}
                        style={styles.tab}
                        activeOpacity={0.7}
                        onPress={() => {
                            if (ativo) {
                                if (tab.label === "Início" && onInicioPress) {
                                    onInicioPress();
                                }
                                return;
                            }
                            router.navigate(tab.route as any);
                        }}
                    >
                        <View style={styles.iconWrapper}>
                            <Ionicons
                                name={ativo ? tab.iconActive : tab.icon}
                                size={24}
                                color={ativo ? "#004080" : "#8E8E93"}
                            />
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
});