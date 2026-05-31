import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PlanoService } from "../src/RemedioJa/database/plano_db";

export default function TelaPlanos() {
  const router = useRouter();
  const { t } = useTranslation();

  const obterRotuloPlano = (nomeDoPlano: string) => {
    switch (nomeDoPlano) {
      case "Gratuito":
        return t("planos.tipos.gratuito");
      case "Base":
        return t("planos.tipos.base");
      case "Premium":
        return t("planos.tipos.premium");
      case "Extra Premium":
        return t("planos.tipos.extraPremium");
      default:
        return nomeDoPlano;
    }
  };

  const efetivarAssinatura = async (nomeDoPlano: string) => {
    try {
      const jsonValue = await AsyncStorage.getItem("@sessao_ativa");
      const usuarioLogado = jsonValue != null ? JSON.parse(jsonValue) : null;

      if (usuarioLogado && usuarioLogado.id) {
        await PlanoService.salvarPlano(usuarioLogado.id, nomeDoPlano);

        const usuarioAtualizado = { ...usuarioLogado, plano: nomeDoPlano };
        await AsyncStorage.setItem(
          "@sessao_ativa",
          JSON.stringify(usuarioAtualizado),
        );

        router.back();
      } else {
        Alert.alert(t("common.erro"), t("planos.alertas.usuarioNaoIdentificado"));
      }
    } catch (error) {
      Alert.alert(t("common.erro"), t("planos.alertas.erroSalvar"));
      console.error(error);
    }
  };

  const efetivarCancelamento = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@sessao_ativa");
      const usuarioLogado = jsonValue != null ? JSON.parse(jsonValue) : null;

      if (usuarioLogado && usuarioLogado.id) {
        await PlanoService.cancelarPlano(usuarioLogado.id);

        const usuarioAtualizado = { ...usuarioLogado, plano: "Gratuito" };
        await AsyncStorage.setItem(
          "@sessao_ativa",
          JSON.stringify(usuarioAtualizado),
        );

        Alert.alert(t("common.sucesso"), t("planos.alertas.cancelamentoSucesso"), [
          { text: t("common.ok"), onPress: () => router.back() },
        ]);
      }
    } catch (error) {
      Alert.alert(t("common.erro"), t("planos.alertas.erroCancelar"));
    }
  };

  const selecionarPlano = (nomeDoPlano: string) => {
    if (nomeDoPlano === "Gratuito") {
      Alert.alert(
        t("planos.alertas.cancelarAssinaturaTitulo"),
        t("planos.alertas.cancelarAssinaturaMsg", { plano: obterRotuloPlano("Gratuito") }),
        [
          { text: t("common.cancelar"), style: "cancel" },
          {
            text: t("planos.alertas.simCancelar"),
            onPress: efetivarCancelamento,
            style: "destructive",
          },
        ],
      );
    } else {
      Alert.alert(
        t("planos.alertas.confirmarPlanoTitulo"),
        t("planos.alertas.confirmarPlanoMsg", {
          plano: obterRotuloPlano(nomeDoPlano),
        }),
        [
          { text: t("common.cancelar"), style: "cancel" },
          { text: t("common.confirmar"), onPress: () => efetivarAssinatura(nomeDoPlano) },
        ],
      );
    }
  };

  const planos = [
    {
      nome: "Gratuito",
      rotulo: t("planos.tipos.gratuito"),
      preco: t("planos.precos.gratuito"),
      descricao: t("planos.descricao.gratuito"),
      beneficios: [
        t("planos.beneficios.gratuito.0"),
        t("planos.beneficios.gratuito.1"),
        t("planos.beneficios.gratuito.2"),
      ],
      destaque: false,
    },
    {
      nome: "Base",
      rotulo: t("planos.tipos.base"),
      preco: t("planos.precos.base"),
      descricao: t("planos.descricao.base"),
      beneficios: [
        t("planos.beneficios.base.0"),
        t("planos.beneficios.base.1"),
        t("planos.beneficios.base.2"),
      ],
      destaque: false,
    },
    {
      nome: "Premium",
      rotulo: t("planos.tipos.premium"),
      preco: t("planos.precos.premium"),
      descricao: t("planos.descricao.premium"),
      beneficios: [
        t("planos.beneficios.premium.0"),
        t("planos.beneficios.premium.1"),
        t("planos.beneficios.premium.2"),
      ],
      destaque: true,
    },
    {
      nome: "Extra Premium",
      rotulo: t("planos.tipos.extraPremium"),
      preco: t("planos.precos.extraPremium"),
      descricao: t("planos.descricao.extraPremium"),
      beneficios: [
        t("planos.beneficios.extraPremium.0"),
        t("planos.beneficios.extraPremium.1"),
        t("planos.beneficios.extraPremium.2"),
      ],
      destaque: false,
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>{t("planos.titulo")}</Text>
      <Text style={styles.subtitulo}>{t("planos.subtitulo")}</Text>

      {planos.map((plano, index) => (
        <View
          key={index}
          style={[styles.card, plano.destaque && styles.cardDestaque]}
        >
          {plano.destaque && <Text style={styles.selo}>{t("planos.seloDestaque")}</Text>}

          <Text style={styles.nomePlano}>{plano.rotulo}</Text>
          <Text style={styles.preco}>{plano.preco}</Text>
          <Text style={styles.descricao}>{plano.descricao}</Text>

          <View style={styles.beneficios}>
            {plano.beneficios.map((beneficio, i) => (
              <Text key={i} style={styles.beneficio}>
                ➔ {beneficio}
              </Text>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.botao, plano.destaque && styles.botaoDestaque]}
            onPress={() => selecionarPlano(plano.nome)}
          >
            <Text style={styles.textoBotao}>
              {plano.nome === "Gratuito" ? t("planos.botao.gratis") : t("planos.botao.assinar")}
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity
        style={styles.btnCancelar}
        onPress={() => selecionarPlano("Gratuito")}
      >
        <Ionicons name="close-circle-outline" size={20} color="#FFFFFF" />
        <Text style={styles.txtCancelar}>{t("planos.botao.cancelarAssinatura")}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#dadde0",
    padding: 20,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#004080",
    textAlign: "center",
    marginTop: 20,
  },
  subtitulo: {
    fontSize: 15,
    color: "#000000",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#DDE8E1",
    elevation: 3,
  },
  cardDestaque: {
    borderColor: "#3eed47",
    borderWidth: 2,
  },
  selo: {
    backgroundColor: "#3eed47",
    color: "#FFFFFF",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 10,
  },
  nomePlano: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#004080",
  },
  preco: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3eed47",
    marginTop: 6,
  },
  descricao: {
    fontSize: 14,
    color: "#000000",
    marginTop: 8,
    marginBottom: 12,
  },
  beneficios: {
    marginTop: 8,
    marginBottom: 18,
  },
  beneficio: {
    fontSize: 14,
    color: "#004080",
    marginBottom: 6,
  },
  botao: {
    backgroundColor: "#004080",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  botaoDestaque: {
    backgroundColor: "#2EAD6B",
  },
  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  btnCancelar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 50,
    padding: 15,
    borderWidth: 1,
    borderColor: "#FF3B30",
    borderRadius: 12,
    backgroundColor: "#FF3B30",
  },
  txtCancelar: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
    marginLeft: 8,
  },
});
