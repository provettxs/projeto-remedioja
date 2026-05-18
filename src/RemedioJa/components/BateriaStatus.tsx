import React from "react";
import { StyleSheet, Text, View } from "react-native";

// Definindo o que o componente precisa receber (Props)
interface BateriaStatusProps {
  nivel: number;
  carregando: boolean;
  isLow: boolean;
}

const BateriaStatus = ({ nivel, carregando, isLow }: BateriaStatusProps) => {
  return (
    <View style={[styles.bateriaTag, isLow && styles.bateriaBaixaContainer]}>
      <Text style={[styles.textoBateria, isLow && styles.textoBateriaBaixa]}>
        {carregando ? "⚡" : "🔋"} {nivel}% -{" "}
        {carregando
          ? "Carregando"
          : isLow
            ? "Conectar carregador"
            : "Bateria OK"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bateriaTag: {
    backgroundColor: "#e8f5e9", // Verde bem clarinho de fundo padrão
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  textoBateria: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#2e7d32", // Texto verde padrão
  },
  bateriaBaixaContainer: {
    backgroundColor: "#FF3B30", // Fundo vermelho chamativo se estiver baixo
  },
  textoBateriaBaixa: {
    color: "#FFFFFF", // Texto branco para dar alto contraste com o fundo vermelho
  },
});

export default BateriaStatus;
