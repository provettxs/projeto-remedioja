import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function DadosPaciente() {

    const router = useRouter();

    const { paciente, idade } = useLocalSearchParams();

    return (

        <SafeAreaView style={styles.container}>

            <View style={styles.header}>

                <View style={styles.headerTop}>

                    <TouchableOpacity
                        style={styles.botaoVoltar}
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >

                        <Ionicons
                            name="arrow-back"
                            size={28}
                            color="#0F0F0F"
                        />

                    </TouchableOpacity>

                    <Text style={styles.titulo}>
                        {paciente}
                    </Text>

                </View>

            </View>

            <View style={styles.perfilContainer}>

                <View style={styles.avatar}>

                    <Text style={styles.avatarTexto}>
                        {String(paciente).charAt(0)}
                    </Text>

                </View>

                <Text style={styles.nomePaciente}>
                    {paciente}
                </Text>

                <Text style={styles.idade}>
                    {idade} anos
                </Text>

            </View>

        </SafeAreaView>

    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F6F7F7",
    },

    header: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },

    headerTop: {
        flexDirection: "row",
        alignItems: "center",
    },

    botaoVoltar: {
        marginRight: 14,
    },

    titulo: {
        fontSize: 24,
        fontWeight: "700",
        color: "#0F0F0F",
    },

    perfilContainer: {
        alignItems: "center",
        justifyContent: "center",
        marginTop: 50,
    },

    avatar: {
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: "#7B61FF",
        alignItems: "center",
        justifyContent: "center",
    },

    avatarTexto: {
        fontSize: 90,
        fontWeight: "bold",
        color: "#FFFFFF",
    },

    nomePaciente: {
        marginTop: 24,
        fontSize: 28,
        fontWeight: "700",
        color: "#111827",
    },

    idade: {
        marginTop: 8,
        fontSize: 16,
        color: "#6B7280",
    },

});