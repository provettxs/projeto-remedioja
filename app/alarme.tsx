import { Audio } from "expo-av";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";

export default function AlarmeScreen() {
  const router = useRouter();
  const { medicamento } = useLocalSearchParams<{ medicamento: string }>();
  const somAlarmeRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    // Iniciar vibração contínua e pesada enquanto a tela estiver aberta
    const intervalVibrar = setInterval(() => {
      Vibration.vibrate([500, 500, 500], true);
    }, 1500);

    // Tocar um som em loop persistente para o idoso escutar mesmo longe
    // Dentro do useEffect no arquivo app/alarme.tsx:

    async function iniciarSom() {
      try {
        // Ativa o áudio no modo correto para que toque mesmo em modo silencioso/vibrar do sistema
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          playThroughEarpieceAndroid: false, // Força sair no alto-falante principal
        });

        // Carrega e reproduz o som da pasta assets
        const { sound } = await Audio.Sound.createAsync(
          require("../assets/sounds/universfield-digital-alarm-clock-151920.mp3"),
          {
            shouldPlay: true,
            isLooping: true, // Mantém o som tocando repetidamente
            volume: 1.0, // Volume máximo do app
          },
        );

        somAlarmeRef.current = sound;
      } catch (error) {
        console.warn("Não foi possível tocar o som do alarme:", error);
      }
    }

    iniciarSom();

    return () => {
      clearInterval(intervalVibrar);
      Vibration.cancel();
      if (somAlarmeRef.current) {
        const somParaLimpar = somAlarmeRef.current;
        somParaLimpar
          .stopAsync()
          .then(() => {
            somParaLimpar.unloadAsync();
          })
          .catch((err) =>
            console.warn("Erro ao parar ou descarregar o som do alarme:", err),
          );
      }
    };
  }, []);

  const pararAlarme = () => {
    // Aqui você executará a query no SQLite para registrar que a dose foi tomada
    router.replace("/NotificacoesScreen"); // Retorna para a listagem
  };

  const adiarAlarme = async () => {
    // Agenda um novo disparo para daqui 10 minutos (600 segundos)
    router.replace("/"); // Volta para a Home
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />

      <View style={styles.alertaCard}>
        <Text style={styles.emojiAnimado}>⏰</Text>
        <Text style={styles.tituloUrgente}>HORA DO REMÉDIO!</Text>

        <View style={styles.boxMedicamento}>
          <Text style={styles.txtMedicamento}>
            {medicamento || "Seu Medicamento"}
          </Text>
        </View>

        <Text style={styles.avisoAcessivel}>
          Por favor, confirme que tomou o remédio antes de fechar.
        </Text>

        {/* BOTÕES GIGANTES TEXTUAIS PARA IDOSOS */}
        <TouchableOpacity
          style={styles.btnConfirmar}
          onPress={pararAlarme}
          activeOpacity={0.7}
        >
          <Text style={styles.btnTextoConfirmar}>JÁ TOMEI O REMÉDIO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnAdiar}
          onPress={adiarAlarme}
          activeOpacity={0.7}
        >
          <Text style={styles.btnTextoAdiar}>RELEMBRAR EM 10 MIN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFECEC",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  alertaCard: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 32,
    padding: 30,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  emojiAnimado: { fontSize: 72, marginBottom: 10 },
  tituloUrgente: {
    fontSize: 26,
    fontWeight: "900",
    color: "#CC0000",
    textAlign: "center",
    letterSpacing: 1,
  },
  boxMedicamento: {
    backgroundColor: "#F0F4F8",
    width: "100%",
    padding: 20,
    borderRadius: 20,
    marginVertical: 20,
    borderWidth: 2,
    borderColor: "#004080",
  },
  txtMedicamento: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#002244",
    textAlign: "center",
  },
  avisoAcessivel: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  btnConfirmar: {
    width: "100%",
    backgroundColor: "#2E7D32",
    paddingVertical: 22,
    borderRadius: 24,
    alignItems: "center",
    marginBottom: 15,
    elevation: 4,
  },
  btnTextoConfirmar: { color: "#FFF", fontSize: 20, fontWeight: "900" },
  btnAdiar: {
    width: "100%",
    backgroundColor: "#FFA000",
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: "center",
    elevation: 2,
  },
  btnTextoAdiar: { color: "#000", fontSize: 16, fontWeight: "700" },
});
