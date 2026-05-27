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
import { MedicamentoService } from "../src/RemedioJa/database/medicamento_db";
import { FirebaseSyncService } from "../src/RemedioJa/services/FirebaseSyncService";

export default function AlarmeScreen() {
  const router = useRouter();

  // 1. Pegamos também o id do remédio, o horário planejado e o id do idoso via parâmetros da rota
  const { id, medicamento, horario, idosoId } = useLocalSearchParams<{
    id: string;
    medicamento: string;
    horario: string;
    idosoId: string;
  }>();

  const somAlarmeRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    // --- Lógica de Vibração e Som (Mantém exatamente igual ao seu) ---
    const intervalVibrar = setInterval(() => {
      Vibration.vibrate([500, 500, 500], true);
    }, 1500);

    async function iniciarSom() {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          playThroughEarpieceAndroid: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          require("../assets/sounds/universfield-digital-alarm-clock-151920.mp3"),
          { shouldPlay: true, isLooping: true, volume: 1.0 },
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
          .catch((err) => console.warn("Erro ao limpar som:", err));
      }
    };
  }, []);

  // 2. FUNÇÃO ATUALIZADA COM SQLITE + FIREBASE SINK
  const pararAlarme = async () => {
    // Validação de segurança caso os parâmetros não tenham vindo corretamente
    if (!id || !horario) {
      console.warn(
        "[Alarme] Faltando parâmetros de ID ou Horário para dar baixa.",
      );
      router.replace("./tabs/TelaIdoso"); // Volta seguro para a tela principal
      return;
    }

    try {
      const medId = parseInt(id, 10);

      // A: Salva o status de tomado como TRUE no SQLite local
      console.log(
        `[Alarme] Atualizando SQLite local para o remédio ID: ${medId}`,
      );
      await MedicamentoService.updateStatusTomado(medId, horario, true);

      // B: Dispara a sincronização em tempo real com o Firebase Firestore
      console.log(
        `[FirebaseSync] Disparando alerta de confirmação via Tela de Alarme: ${medicamento}`,
      );
      await FirebaseSyncService.dispararAlertaCuidador({
        idosoId: idosoId ? parseInt(idosoId, 10) : 1,
        medicamentoNome: medicamento || "Medicamento Desconhecido",
        dosagem: "Verificado no Alarme", // Ou repasse a dosagem se preferir coletar via searchParams
        horarioPlanejado: horario,
      });

      // C: Redireciona de volta para a Home (ou index do aplicativo) de forma segura, evitando a tela preta
      router.replace("./tabs/TelaIdoso");
    } catch (error) {
      console.error("[Alarme] Erro ao processar confirmação de dose:", error);
      // Fallback seguro mesmo se a nuvem falhar, o idoso não fica preso na tela de alarme
      router.replace("./tabs/TelaIdoso");
    }
  };

  const adiarAlarme = async () => {
    // Retorna em segurança para a Home
    router.replace("./tabs/TelaIdoso");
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
