import { useRouter } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useBateria } from "../hooks/useBateria";
import BateriaStatus from "./BateriaStatus";

interface HeaderPerfilProps {
  nome: string;
  fotoUrl: string | null;
  plano: string;
}

const HeaderPerfil = ({ nome, fotoUrl, plano }: HeaderPerfilProps) => {
  const router = useRouter();
  const { nivelBateria, estaCarregando, isLow } = useBateria();

  return (
    <View style={styles.header}>
      <View style={styles.perfilContainer}>
        <View style={styles.bordaAvatar}>
          <Image
            style={styles.avatarImage}
            source={
              fotoUrl ? { uri: fotoUrl } : require("@/assets/Image/Iron.jpg")
            }
          ></Image>
        </View>

        <View style={styles.textosPerfil}>
          <Text style={styles.textoNome} numberOfLines={1}>
            {nome}
          </Text>
        </View>
      </View>

      <View style={styles.statusContainer}>
        <BateriaStatus
          nivel={nivelBateria}
          carregando={estaCarregando}
          isLow={isLow}
        />
      </View>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: "/TelaPlanos" })}
        style={styles.badgePlano}
      >
        <Text style={styles.textoBadgePlano}>{plano.toUpperCase()}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 5,
    marginBottom: 10,
  },
  perfilContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  bordaAvatar: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    borderWidth: 3,
    borderColor: "#0081c9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  avatarImage: { width: 55, height: 55, borderRadius: 27 },
  textoNome: {
    color: "#333",
    fontSize: 22,
    fontWeight: "bold",
    marginRight: 5,
    flexShrink: 1,
  },
  textosPerfil: { flex: 1, marginLeft: 5 },
  statusContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    marginTop: 15,
    gap: 8,
  },
  badgePlano: {
    borderWidth: 1.5,
    borderColor: "#28A745",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    marginTop: 8,
  },
  textoBadgePlano: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#28A745",
  },
});
export default HeaderPerfil;
