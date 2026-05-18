import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useCalendario } from "../hooks/useCalendario";

const Calendario = () => {
  const { semana, dataFormatada } = useCalendario();
  return (
    <View style={styles.calendarioContainer}>
      <View style={styles.diasSemana}>
        {semana.map((dia, index) => (
          <View key={index} style={styles.diaItem}>
            <Text style={styles.textoDia}>{dia.nome}</Text>
            <View style={dia.isHoje ? styles.diaAtivo : null}>
              <Text
                style={[
                  styles.textoNumero,
                  dia.isHoje && styles.textoNumeroAtivo,
                ]}
              >
                {dia.numero}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.hojeTexto}>Hoje, {dataFormatada}</Text>
    </View>
  );
};

export default Calendario;

const styles = StyleSheet.create({
  calendarioContainer: {
    backgroundColor: "white",
    paddingVertical: 15,
    borderRadius: 20,
    marginHorizontal: 15,
    marginTop: 15,
    elevation: 3,
  },
  diasSemana: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  diaItem: { alignItems: "center" },
  textoDia: { color: "#999", fontSize: 12 },
  textoNumero: { fontSize: 16, fontWeight: "bold", color: "#333" },
  diaAtivo: {
    backgroundColor: "#0081C9",
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  textoNumeroAtivo: { color: "white" },
  hojeTexto: {
    textAlign: "center",
    color: "#0081C9",
    fontWeight: "bold",
    fontSize: 15,
  },
});
