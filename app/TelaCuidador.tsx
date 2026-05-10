import React from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

type Paciente = {
    id: string;
    nome: string;
    idade: number;
    status: string;
    medico: string;
};

const pacientes: Paciente[] = [

    {
        id: "1",
        nome: "João Silva",
        idade: 72,
        status: "Tomou os remédios",
        medico: "Dr. Carlos",
    },
    {
        id: "2",
        nome: "Maria Oliveira",
        idade: 68,
        status: "Pendente",
        medico: "Dra. Fernanda",
    },
    {
        id: "3",
        nome: "Carlos Souza",
        idade: 80,
        status: "Tomou os remédios",
        medico: "Dr. Ricardo",
    },
    {
        id: "4",
        nome: "Antônio Pereira",
        idade: 77,
        status: "Pendente",
        medico: "Dra. Juliana",
    },
    {
        id: "5",
        nome: "Helena Martins",
        idade: 83,
        status: "Tomou os remédios",
        medico: "Dr. Marcelo",
    },
    {
        id: "6",
        nome: "José Almeida",
        idade: 74,
        status: "Pendente",
        medico: "Dra. Camila",
    },

];

export default function CuidadorScreen() {

    const router = useRouter();

    const abrirPaciente = (paciente: Paciente) => {

        router.push({
            pathname: "/DadosPaciente",
            params: {
                paciente: paciente.nome,
                medico: paciente.medico,
                idade: paciente.idade,
            },
        });

    };

    const renderPaciente = ({ item }: { item: Paciente }) => (

        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => abrirPaciente(item)}
        >

            <View style={styles.cardTopo}>

                <View style={styles.avatar}>
                    <Text style={styles.avatarTexto}>
                        {item.nome.charAt(0)}
                    </Text>
                </View>

                <View style={styles.info}>

                    <Text style={styles.nome}>
                        {item.nome}
                    </Text>

                    <Text style={styles.idade}>
                        {item.idade} anos
                    </Text>

                </View>

                <Ionicons
                    name="chevron-forward"
                    size={22}
                    color="#9CA3AF"
                />

            </View>

            <View
                style={[
                    styles.status,
                    item.status === "Tomou os remédios"
                        ? styles.statusOk
                        : styles.statusPendente,
                ]}
            >

                <Text style={styles.statusTexto}>
                    {item.status}
                </Text>

            </View>

        </TouchableOpacity>

    );

    return (

        <SafeAreaView style={styles.container}>

            <View style={styles.header}>

                <View style={styles.headerTop}>

                    <TouchableOpacity
                        style={styles.btnVoltar}
                        onPress={() => router.push("/cuidador")}
                        activeOpacity={0.7}
                    >

                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color="#0F0F0F"
                        />

                    </TouchableOpacity>

                    <Text style={styles.titulo}>
                        Meus Pacientes
                    </Text>

                </View>

            </View>

            <Text style={styles.subtitulo}>
                Confira abaixo o status de cada paciente em relação às medicações.
            </Text>

            <View style={styles.listaWrapper}>

                <FlatList
                    data={pacientes}
                    keyExtractor={(item) => item.id}
                    renderItem={renderPaciente}
                    contentContainerStyle={styles.lista}
                    showsVerticalScrollIndicator={false}
                />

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
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },

    headerTop: {
        flexDirection: "row",
        alignItems: "center",
    },

    btnVoltar: {
        padding: 4,
    },

    titulo: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#0F0F0F",
        marginLeft: 12,
    },

    subtitulo: {
        paddingHorizontal: 24,
        paddingTop: 18,
        fontSize: 14,
        color: "#6B7280",
        lineHeight: 20,
    },

    listaWrapper: {
        flex: 1,
    },

    lista: {
        padding: 20,
        gap: 16,
        paddingBottom: 30,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
    },

    cardTopo: {
        flexDirection: "row",
        alignItems: "center",
    },

    avatar: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: "#7B61FF20",
        justifyContent: "center",
        alignItems: "center",
    },

    avatarTexto: {
        color: "#7B61FF",
        fontSize: 22,
        fontWeight: "bold",
    },

    info: {
        flex: 1,
        marginLeft: 14,
    },

    nome: {
        color: "#111827",
        fontSize: 17,
        fontWeight: "700",
    },

    idade: {
        color: "#6B7280",
        marginTop: 3,
        fontSize: 14,
    },

    status: {
        marginTop: 16,
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: "center",
    },

    statusOk: {
        backgroundColor: "#22C55E",
    },

    statusPendente: {
        backgroundColor: "#EF4444",
    },

    statusTexto: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 14,
    },

});