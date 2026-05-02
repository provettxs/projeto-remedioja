import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();

  // Exemplo de dado que viria do seu banco SQL Server/Azure
  const remediosHoje = [
    { id: 1, nome: "Dipirona", hora: "08:00", status: "tomado" },
    { id: 2, nome: "Vitamina C", hora: "12:00", status: "pendente" },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Próximas Doses</Text>

        {remediosHoje.map((item) => (
          <View key={item.id} style={styles.card}>
            <View
              style={[
                styles.statusIndicator,
                {
                  backgroundColor:
                    item.status === "tomado" ? "#3eed47" : "#f5fc19",
                },
              ]}
            />
            <View style={styles.cardInfo}>
              <Text style={styles.remedioNome}>{item.nome}</Text>
              <Text style={styles.remedioHora}>{item.hora}</Text>
            </View>
            <Ionicons
              name={
                item.status === "tomado" ? "checkmark-circle" : "time-outline"
              }
              size={28}
              color="#004080"
            />
          </View>
        ))}
      </ScrollView>

      {/* Botão Flutuante para Adicionar (C do CRUD) */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push("/scan")}>
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  scroll: { padding: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#004080",
    marginBottom: 15,
  },
  card: {
    backgroundColor: "#FFF",
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
  },
  statusIndicator: {
    width: 6,
    height: "100%",
    borderRadius: 3,
    marginRight: 15,
  },
  cardInfo: { flex: 1 },
  remedioNome: { fontSize: 16, fontWeight: "bold", color: "#333" },
  remedioHora: { fontSize: 14, color: "#666" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: "#004080",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
});
