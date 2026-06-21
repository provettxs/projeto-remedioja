import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarraNavegacao from "../src/RemedioJa/components/BarraNavegacao";
import { TamanhoFonte, useTema } from "../src/RemedioJa/contexts/TemaContext";
import { contarNaoLidas } from "../src/RemedioJa/database/notificacao_db";
import { useUsuarioId } from "../src/RemedioJa/hooks/useUsuarioId";
import { sincronizarAlertas } from "../src/RemedioJa/services/monitorRemedios";
import { solicitarPermissaoNotificacao } from "../src/RemedioJa/services/notificacaoNativa";

// --- TIPOS ---
type OpcaoItem = {
  id: string;
  icone: string;
  corIcone?: string;
  label: string;
  sublabel?: string;
  tipo: "nav" | "toggle" | "info";
  valor?: boolean;
  onToggle?: (v: boolean) => void;
  onPress?: () => void;
  badge?: string;
  corBadge?: string;
};

// --- COMPONENTES ---
function SecaoTitulo({
  titulo,
  cores,
  fs,
}: {
  titulo: string;
  cores: any;
  fs: (n: number) => number;
}) {
  return (
    <Text
      style={[
        styles.secaoTitulo,
        { color: cores.textoMuted, fontSize: fs(11) },
      ]}
    >
      {titulo.toUpperCase()}
    </Text>
  );
}

function OpcaoRow({
  item,
  cores,
  fs,
}: {
  item: OpcaoItem;
  cores: any;
  fs: (n: number) => number;
}) {
  return (
    <TouchableOpacity
      style={styles.opcaoRow}
      onPress={item.tipo !== "toggle" ? item.onPress : undefined}
      activeOpacity={item.tipo === "toggle" ? 1 : 0.7}
    >
      <View
        style={[
          styles.opcaoIconeBg,
          {
            backgroundColor: item.corIcone
              ? item.corIcone + "20"
              : cores.separador,
          },
        ]}
      >
        <Ionicons
          name={item.icone as any}
          size={20}
          color={item.corIcone ?? cores.textoSub}
        />
      </View>
      <View style={styles.opcaoInfo}>
        <Text
          style={[styles.opcaoLabel, { color: cores.texto, fontSize: fs(15) }]}
        >
          {item.label}
        </Text>
        {item.sublabel ? (
          <Text
            style={[
              styles.opcaoSublabel,
              { color: cores.textoMuted, fontSize: fs(12) },
            ]}
          >
            {item.sublabel}
          </Text>
        ) : null}
      </View>
      {item.badge && (
        <View
          style={[
            styles.opcaoBadge,
            { backgroundColor: item.corBadge ?? "#0081c9" },
          ]}
        >
          <Text style={styles.opcaoBadgeTexto}>{item.badge}</Text>
        </View>
      )}
      {item.tipo === "toggle" ? (
        <Switch
          value={item.valor}
          onValueChange={item.onToggle}
          trackColor={{ false: cores.borda, true: "#004080" }}
          thumbColor="white"
        />
      ) : item.tipo === "nav" ? (
        <Ionicons name="chevron-forward" size={18} color={cores.textoMuted} />
      ) : null}
    </TouchableOpacity>
  );
}

// --- TELA ---
const TOGGLES_KEY = "@config_toggles";

type ModalTipo = "faq" | "privacidade" | "fonte" | null;

const FAQ_ITENS = [
  { q: "configuracoes.faq.pergunta1", r: "configuracoes.faq.resposta1" },
  { q: "configuracoes.faq.pergunta2", r: "configuracoes.faq.resposta2" },
  { q: "configuracoes.faq.pergunta3", r: "configuracoes.faq.resposta3" },
  { q: "configuracoes.faq.pergunta4", r: "configuracoes.faq.resposta4" },
  { q: "configuracoes.faq.pergunta5", r: "configuracoes.faq.resposta5" },
  { q: "configuracoes.faq.pergunta6", r: "configuracoes.faq.resposta6" },
  { q: "configuracoes.faq.pergunta7", r: "configuracoes.faq.resposta7" },
];

const IDIOMA_KEY = "@config_idioma";

export default function ConfiguracoesScreen() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const POLITICA_PRIVACIDADE = t("configuracoes.privacidade.texto");
  const usuarioId = useUsuarioId();
  const {
    cores,
    escuro,
    alternarTema,
    tamanhoFonte,
    escalaFonte,
    setTamanhoFonte,
  } = useTema();

  const OPCOES_FONTE: {
    label: string;
    valor: TamanhoFonte;
    exemplo: number;
  }[] = [
    {
      label: t("configuracoes.preferencias.fontes.pequeno"),
      valor: "pequeno",
      exemplo: 13,
    },
    {
      label: t("configuracoes.preferencias.fontes.normal"),
      valor: "normal",
      exemplo: 15,
    },
    {
      label: t("configuracoes.preferencias.fontes.grande"),
      valor: "grande",
      exemplo: 18,
    },
    {
      label: t("configuracoes.preferencias.fontes.muitoGrande"),
      valor: "muito_grande",
      exemplo: 22,
    },
  ];
  const [perfilNome, setPerfilNome] = useState(t("common.carregando"));
  const [perfilEmail, setPerfilEmail] = useState("");
  const [perfilFoto, setPerfilFoto] = useState<string | null>(null);
  const [planoAtual, setPlanoAtual] = useState("Gratuito");
  const [tipoUsuario, setTipoUsuario] = useState<string | null>(null);
  const [idiomaAtual, setIdiomaAtual] = useState(i18n.language ?? "pt");
  const [notifNaoLidas, setNotifNaoLidas] = useState(0);
  const [toggles, setToggles] = useState({
    biometria: false,
    alertaDose: true,
    alertaEstoque: true,
    alertaSOS: true,
  });
  const [modalAtivo, setModalAtivo] = useState<ModalTipo>(null);

  const obterCoresDoPlano = (nomePlano: string) => {
    switch (nomePlano) {
      case "Base":
        return { fundo: "#E8F4FD", texto: "#0081c9" };
      case "Premium":
        return { fundo: "#EAFBF1", texto: "#2EAD6B" };
      case "Extra Premium":
        return { fundo: "#FFF8E1", texto: "#FF9500" };
      case "Gratuito":
      default:
        return { fundo: "#F0F2F5", texto: "#666666" };
    }
  };

  const coresPlano = obterCoresDoPlano(planoAtual);

  // Carregar idioma salvo
  useEffect(() => {
    AsyncStorage.getItem(IDIOMA_KEY).then((lang) => {
      if (lang && lang !== i18n.language) {
        i18n.changeLanguage(lang);
        setIdiomaAtual(lang);
      }
    });
    // i18n é estável — referência não muda entre renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fs = (base: number) => base * escalaFonte;

  const carregarPerfil = useCallback(async () => {
    try {
      const json = await AsyncStorage.getItem("@sessao_ativa");
      if (json) {
        const u = JSON.parse(json);
        setPerfilNome(u.nome ?? t("common.usuario"));
        setPerfilEmail(u.email ?? "");
        setPerfilFoto(u.foto_perfil ?? null);

        if (u.plano) {
          setPlanoAtual(u.plano);
        }
        if (u.tipo) {
          setTipoUsuario(u.tipo);
        }
      }
    } catch (e) {
      console.warn("Erro ao carregar perfil:", e);
    }
  }, [t]);

  const carregarNotifNaoLidas = useCallback(async () => {
    if (!usuarioId || usuarioId < 0 || Platform.OS === "web") return;
    try {
      const total = await contarNaoLidas(usuarioId);
      setNotifNaoLidas(total);
    } catch {
      // silencioso
    }
  }, [usuarioId]);

  useFocusEffect(
    useCallback(() => {
      carregarPerfil();
      carregarNotifNaoLidas();
    }, [carregarPerfil, carregarNotifNaoLidas]),
  );

  useEffect(() => {
    AsyncStorage.getItem(TOGGLES_KEY).then((val) => {
      if (val != null) setToggles(JSON.parse(val));
    });
  }, []);

  const setToggle = useCallback(
    (key: keyof typeof toggles) => async (val: boolean) => {
      if (key === "biometria" && val) {
        const compativel = await LocalAuthentication.hasHardwareAsync();
        const registrado = await LocalAuthentication.isEnrolledAsync();
        if (!compativel || !registrado) {
          Alert.alert(
            t("configuracoes.alertas.biometriaTitulo"),
            t("configuracoes.alertas.biometriaMsg"),
          );
          return;
        }
        const resultado = await LocalAuthentication.authenticateAsync({
          promptMessage: t("configuracoes.alertas.biometriaPrompt"),
          cancelLabel: t("configuracoes.alertas.cancelar"),
        });
        if (!resultado.success) return;
      }
      if (
        (key === "alertaDose" ||
          key === "alertaEstoque" ||
          key === "alertaSOS") &&
        val
      ) {
        const concedida = await solicitarPermissaoNotificacao();
        if (!concedida) {
          Alert.alert(
            t("configuracoes.alertas.permNegadaTitulo"),
            t("configuracoes.alertas.permNegadaMsg"),
          );
          return;
        }
      }
      setToggles((prev) => {
        const novo = { ...prev, [key]: val };
        AsyncStorage.setItem(TOGGLES_KEY, JSON.stringify(novo));
        if (
          (key === "alertaDose" || key === "alertaEstoque") &&
          Platform.OS !== "web" &&
          usuarioId &&
          usuarioId > 0
        ) {
          sincronizarAlertas(usuarioId).catch(() => {});
        }
        return novo;
      });
    },
    [usuarioId, t],
  );

  const contaItens: OpcaoItem[] = [
    {
      id: "perfil",
      icone: "person",
      corIcone: "#004080",
      label: t("configuracoes.conta.perfil"),
      sublabel: t("configuracoes.conta.perfilSub"),
      tipo: "nav",
      onPress: () => router.push("./editar-perfil"),
    },
    {
      id: "remedios",
      icone: "medkit",
      corIcone: "#00796B",
      label: t("configuracoes.conta.remedios"),
      sublabel: t("configuracoes.conta.remediosSub"),
      tipo: "nav",
      onPress: () => router.push("./tabs/TelaIdoso"),
    },
    {
      id: "cuidador",
      icone: "people",
      corIcone: "#9B59B6",
      label: t("configuracoes.conta.cuidador"),
      sublabel: t("configuracoes.conta.cuidadorSub"),
      tipo: "nav",
      onPress: () => router.push("./cuidador"),
    },
  ];

  const segurancaItens: OpcaoItem[] = [
    {
      id: "senha",
      icone: "lock-closed",
      corIcone: "#8E44AD",
      label: t("configuracoes.seguranca.senha"),
      tipo: "nav",
      onPress: () => router.push("./alterar-senha"),
    },
    {
      id: "biometria",
      icone: "finger-print",
      corIcone: "#8E44AD",
      label: t("configuracoes.seguranca.biometria"),
      sublabel: toggles.biometria
        ? t("configuracoes.seguranca.biometriaAtiva")
        : t("configuracoes.seguranca.biometriaInativa"),
      tipo: "toggle",
      valor: toggles.biometria,
      onToggle: setToggle("biometria"),
    },
  ];

  const planoItens: OpcaoItem[] = [
    {
      id: "assinatura",
      icone: "star",
      corIcone: coresPlano.texto,
      label: t("configuracoes.plano.meuPlano"),
      sublabel:
        planoAtual === "Gratuito"
          ? t("configuracoes.plano.gratuito")
          : `Plano ${planoAtual}`,
      badge:
        planoAtual === "Gratuito"
          ? t("configuracoes.plano.badgeGratis")
          : t("configuracoes.plano.badgeVip"),
      corBadge: coresPlano.texto,
      tipo: "nav",
      onPress: () => router.push("/TelaPlanos"),
    },
    {
      id: "pagamento",
      icone: "card",
      corIcone: "#F1C40F",
      label: t("configuracoes.plano.pagamento"),
      sublabel: t("configuracoes.plano.pagamentoSub"),
      tipo: "nav",
      onPress: () =>
        Alert.alert(
          t("configuracoes.plano.pagamento"),
          t("configuracoes.alertas.pagamentoMsg"),
        ),
    },
  ];

  const notificacoesItens: OpcaoItem[] = [
    {
      id: "verNotificacoes",
      icone: "notifications",
      corIcone: "#004080",
      label: t("configuracoes.notif.verTodas"),
      sublabel:
        notifNaoLidas > 0
          ? t("configuracoes.notif.naoLidas", { count: notifNaoLidas })
          : undefined,
      badge: notifNaoLidas > 0 ? String(notifNaoLidas) : undefined,
      corBadge: "#CC0000",
      tipo: "nav",
      onPress: () => router.push("/notificacoes"),
    },
    {
      id: "alertaDose",
      icone: "alarm",
      corIcone: "#004080",
      label: t("configuracoes.notif.dose"),
      sublabel: t("configuracoes.notif.doseSub"),
      tipo: "toggle",
      valor: toggles.alertaDose,
      onToggle: setToggle("alertaDose"),
    },
    {
      id: "alertaEstoque",
      icone: "warning",
      corIcone: "#CC8800",
      label: t("configuracoes.notif.estoque"),
      sublabel: t("configuracoes.notif.estoqueSub"),
      tipo: "toggle",
      valor: toggles.alertaEstoque,
      onToggle: setToggle("alertaEstoque"),
    },
    {
      id: "alertaSOS",
      icone: "medkit",
      corIcone: "#FF3B30",
      label: t("configuracoes.notif.sos"),
      sublabel: t("configuracoes.notif.sosSub"),
      tipo: "toggle",
      valor: toggles.alertaSOS,
      onToggle: setToggle("alertaSOS"),
    },
  ];

  const preferenciasItens: OpcaoItem[] = [
    {
      id: "idioma",
      icone: "language",
      corIcone: "#16A085",
      label: t("configuracoes.preferencias.idioma"),
      sublabel:
        idiomaAtual === "en"
          ? t("configuracoes.preferencias.idiomaEnglish")
          : idiomaAtual === "es"
            ? t("configuracoes.preferencias.idiomaEspanhol")
            : t("configuracoes.preferencias.idiomaPortugues"),
      tipo: "nav",
      onPress: () =>
        Alert.alert(
          t("configuracoes.preferencias.idioma"),
          t("configuracoes.preferencias.idiomaDialogo"),
          [
            {
              text: t("configuracoes.preferencias.idiomaPortugues"),
              onPress: () => {
                i18n.changeLanguage("pt");
                setIdiomaAtual("pt");
                AsyncStorage.setItem(IDIOMA_KEY, "pt");
              },
            },
            {
              text: t("configuracoes.preferencias.idiomaEnglish"),
              onPress: () => {
                i18n.changeLanguage("en");
                setIdiomaAtual("en");
                AsyncStorage.setItem(IDIOMA_KEY, "en");
              },
            },
            {
              text: t("configuracoes.preferencias.idiomaEspanhol"),
              onPress: () => {
                i18n.changeLanguage("es");
                setIdiomaAtual("es");
                AsyncStorage.setItem(IDIOMA_KEY, "es");
              },
            },
            { text: t("configuracoes.alertas.cancelar"), style: "cancel" },
          ],
        ),
    },
    {
      id: "modoEscuro",
      icone: "moon",
      corIcone: "#16A085",
      label: t("configuracoes.preferencias.modoEscuro"),
      sublabel: escuro
        ? t("configuracoes.preferencias.modoEscuroAtivo")
        : t("configuracoes.preferencias.modoEscuroInativo"),
      tipo: "toggle",
      valor: escuro,
      onToggle: () => alternarTema(),
    },
    {
      id: "fonte",
      icone: "text",
      corIcone: "#16A085",
      label: t("configuracoes.preferencias.fonte"),
      sublabel:
        OPCOES_FONTE.find((o) => o.valor === tamanhoFonte)?.label ??
        t("configuracoes.preferencias.fontes.normal"),
      tipo: "nav",
      onPress: () => setModalAtivo("fonte"),
    },
  ];

  const suporteItens: OpcaoItem[] = [
    {
      id: "ajuda",
      icone: "help-circle",
      corIcone: "#7F8C8D",
      label: t("configuracoes.suporte.faq"),
      tipo: "nav",
      onPress: () => setModalAtivo("faq"),
    },
    {
      id: "faleConosco",
      icone: "chatbubble",
      corIcone: "#7F8C8D",
      label: t("configuracoes.suporte.faleConosco"),
      tipo: "nav",
      onPress: () =>
        Linking.openURL(
          "mailto:suporte@remedioja.com.br?subject=Suporte%20RemédioJá",
        ),
    },
    {
      id: "privacidade",
      icone: "shield-checkmark",
      corIcone: "#7F8C8D",
      label: t("configuracoes.suporte.privacidade"),
      tipo: "nav",
      onPress: () => setModalAtivo("privacidade"),
    },
    {
      id: "sobre",
      icone: "information-circle",
      corIcone: "#7F8C8D",
      label: t("configuracoes.suporte.sobre"),
      sublabel: t("configuracoes.suporte.sobreSub"),
      tipo: "nav",
      onPress: () =>
        Alert.alert(
          t("configuracoes.suporte.sobre"),
          t("configuracoes.alertas.sobreMsg"),
        ),
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      t("configuracoes.alertas.sairTitulo"),
      t("configuracoes.alertas.sairMsg"),
      [
        { text: t("configuracoes.alertas.cancelar"), style: "cancel" },
        {
          text: t("configuracoes.alertas.sair"),
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("@sessao_ativa");
            router.replace("./login");
          },
        },
      ],
    );
  };

  const renderSecao = (itens: OpcaoItem[]) => (
    <View style={[styles.secaoCard, { backgroundColor: cores.fundoCard }]}>
      {itens.map((item, i) => (
        <View key={item.id}>
          <OpcaoRow item={item} cores={cores} fs={fs} />
          {i < itens.length - 1 && (
            <View
              style={[styles.divisor, { backgroundColor: cores.separador }]}
            />
          )}
        </View>
      ))}
    </View>
  );

  const handleExcluirConta = (idAlvo?: number | string, emailAlvo?: string) => {
    Alert.alert(
      t("configuracoes.alertas.excluirTitulo", "Excluir Conta Permanentemente"),
      t(
        "configuracoes.alertas.excluirMsg",
        "Esta ação é irreversível. Deseja continuar?",
      ),
      [
        {
          text: t("configuracoes.alertas.cancelar", "Cancelar"),
          style: "cancel",
        },
        {
          text: t("configuracoes.alertas.excluir", "Excluir"),
          style: "destructive",
          onPress: () => {
            Alert.alert(
              t("configuracoes.alertas.confirmarTitulo", "Confirmação Final"),
              t(
                "configuracoes.alertas.confirmarMsg",
                "Tem certeza de que deseja apagar todos os seus dados locais e na nuvem?",
              ),
              [
                {
                  text: t("configuracoes.alertas.cancelar", "Cancelar"),
                  style: "cancel",
                },
                {
                  text: t("configuracoes.alertas.deletarTudo", "Deletar Tudo"),
                  style: "destructive",
                  onPress: async () => {
                    // ... dentro do onPress do botão "Deletar Tudo":
                    try {
                      // Define quem é o alvo (se não passar parâmetros, usa o logado como fallback de segurança)
                      let emailParaExclusao = idAlvo
                        ? String(emailAlvo).toLowerCase().trim()
                        : perfilEmail
                          ? perfilEmail.toLowerCase().trim()
                          : "";
                      let idParaExclusao = idAlvo
                        ? String(idAlvo)
                        : usuarioId
                          ? String(usuarioId)
                          : "";

                      if (!emailParaExclusao || !idParaExclusao) {
                        const sessaoObj =
                          await AsyncStorage.getItem("@sessao_ativa");
                        if (sessaoObj) {
                          const parsed = JSON.parse(sessaoObj);
                          if (!emailParaExclusao && parsed.email)
                            emailParaExclusao = parsed.email
                              .toLowerCase()
                              .trim();
                          if (!idParaExclusao && parsed.id)
                            idParaExclusao = String(parsed.id);
                        }
                      }

                      const idNumericoAlvo = Number(idParaExclusao);

                      // 1. LIMPEZA REMOTA DO FIREBASE (Apenas do ID selecionado)
                      try {
                        const {
                          getApp,
                        } = require("@react-native-firebase/app");
                        const {
                          getFirestore,
                          collection,
                          query,
                          where,
                          getDocs,
                          doc,
                          deleteDoc,
                        } = require("@react-native-firebase/firestore");

                        const firestoreDb = getFirestore(getApp());
                        const usuariosRef = collection(firestoreDb, "usuarios");
                        const vinculosRef = collection(firestoreDb, "vinculos");
                        let documentoExcluido = false;

                        console.log(
                          `[Firebase] Iniciando exclusão cirúrgica do ID: ${idNumericoAlvo}`,
                        );

                        // Deleta o usuário alvo na nuvem por e-mail
                        if (emailParaExclusao) {
                          const qEmail = query(
                            usuariosRef,
                            where("email", "==", emailParaExclusao),
                          );
                          const snapshotEmail = await getDocs(qEmail);
                          for (const docSnapshot of snapshotEmail.docs) {
                            await deleteDoc(
                              doc(firestoreDb, "usuarios", docSnapshot.id),
                            );
                          }
                          documentoExcluido = true;
                        }

                        // Remove os vínculos na nuvem onde o idoso_id é o alvo
                        const qComoIdoso = query(
                          vinculosRef,
                          where("idoso_id", "==", idNumericoAlvo),
                        );
                        const snapIdoso = await getDocs(qComoIdoso);

                        snapIdoso.forEach(async (docSnapshot: any) => {
                          await deleteDoc(
                            doc(firestoreDb, "vinculos", docSnapshot.id),
                          );
                        });

                        console.log(
                          `[Firebase] Dados remotos do ID ${idNumericoAlvo} limpos.`,
                        );
                      } catch (fbErr) {
                        console.warn("[Firebase] Erro na nuvem:", fbErr);
                      }

                      // 2. LIMPEZA DO BANCO SQLITE LOCAL (Apenas do ID selecionado!)
                      try {
                        const SQLite = require("expo-sqlite");
                        const db =
                          await SQLite.openDatabaseAsync("remedioja_v6.db");

                        await db.execAsync("PRAGMA foreign_keys = ON;");

                        // 🔥 IMPORTANTE: Deletando com WHERE para não apagar os outros dados do app!
                        await db.runAsync(
                          "DELETE FROM registro_ingestao WHERE agendamento_id IN (SELECT id FROM agendamento WHERE medicamento_id IN (SELECT id FROM medicamento WHERE idoso_id = ?))",
                          [idNumericoAlvo],
                        );
                        await db.runAsync(
                          "DELETE FROM agendamento WHERE medicamento_id IN (SELECT id FROM medicamento WHERE idoso_id = ?)",
                          [idNumericoAlvo],
                        );
                        await db.runAsync(
                          "DELETE FROM medicamento WHERE idoso_id = ?",
                          [idNumericoAlvo],
                        );
                        await db.runAsync(
                          "DELETE FROM vinculo_cuidador WHERE idoso_id = ?",
                          [idNumericoAlvo],
                        );
                        await db.runAsync("DELETE FROM idoso WHERE id = ?", [
                          idNumericoAlvo,
                        ]);
                        await db.runAsync("DELETE FROM usuario WHERE id = ?", [
                          idNumericoAlvo,
                        ]);

                        console.log(
                          `[SQLite] Idoso ID ${idNumericoAlvo} removido localmente com sucesso.`,
                        );
                      } catch (sqliteError: any) {
                        console.warn(
                          "[SQLite] Erro ao limpar tabelas locais:",
                          sqliteError.message,
                        );
                      }

                      // 3. Redirecionamento condicional
                      // Se o cuidador deletou um idoso, NÃO limpa o AsyncStorage dele e só atualiza a lista!
                      const sessaoAtual =
                        await AsyncStorage.getItem("@sessao_ativa");
                      const usuarioLogadoId = sessaoAtual
                        ? JSON.parse(sessaoAtual).id
                        : null;

                      if (Number(usuarioLogadoId) === idNumericoAlvo) {
                        // Se o usuário deletou a PRÓPRIA conta, limpa tudo e desloga
                        await AsyncStorage.removeItem("@sessao_ativa");
                        router.replace("./login");
                      } else {
                        // Se o cuidador deletou um paciente, apenas avisa e fecha o modal/volta de tela
                        Alert.alert(
                          "Sucesso",
                          "Paciente removido com sucesso.",
                        );
                        router.back(); // Volta para a listagem atualizada
                      }
                    } catch (storageError) {
                      console.error(
                        "Erro geral no fluxo de exclusão:",
                        storageError,
                      );
                      Alert.alert(
                        "Erro",
                        "Não foi possível remover completamente os dados do aplicativo.",
                      );
                    }
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: cores.fundo }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        style={[
          styles.header,
          {
            backgroundColor: cores.headerBg,
            borderBottomColor: cores.headerBorda,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.btnVoltar}
        >
          <Ionicons name="arrow-back" size={24} color={cores.primaria} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: cores.primaria }]}>
          {t("configuracoes.titulo")}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* CARD DE PERFIL */}
        <TouchableOpacity
          style={[styles.perfilCard, { backgroundColor: cores.fundoCard }]}
          onPress={() => router.push("./editar-perfil")}
          activeOpacity={0.85}
        >
          <View style={styles.avatarContainer}>
            {perfilFoto ? (
              <Image source={{ uri: perfilFoto }} style={styles.avatarFoto} />
            ) : (
              <View
                style={[
                  styles.avatarCircle,
                  {
                    backgroundColor: cores.badgeFundo,
                    borderColor: cores.primaria,
                  },
                ]}
              >
                <Ionicons name="person" size={40} color={cores.primaria} />
              </View>
            )}
            <View
              style={[
                styles.avatarEditBtn,
                { backgroundColor: cores.primaria },
              ]}
            >
              <Ionicons name="camera" size={14} color="white" />
            </View>
          </View>
          <View style={styles.perfilInfo}>
            <Text style={[styles.perfilNome, { color: cores.primaria }]}>
              {perfilNome}
            </Text>
            <Text style={[styles.perfilEmail, { color: cores.textoSub }]}>
              {perfilEmail}
            </Text>
            <View
              style={[styles.planoBadge, { backgroundColor: coresPlano.fundo }]}
            >
              <Ionicons name="star" size={12} color={coresPlano.texto} />
              <Text style={[styles.planoTexto, { color: coresPlano.texto }]}>
                {planoAtual === "Gratuito"
                  ? t("configuracoes.plano.gratuito")
                  : `Plano ${planoAtual}`}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={cores.textoMuted} />
        </TouchableOpacity>

        <SecaoTitulo
          titulo={t("configuracoes.secoes.conta")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(contaItens)}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.vinculos")}
          cores={cores}
          fs={fs}
        />
        {renderSecao([
          ...(tipoUsuario === "IDOSO"
            ? [
                {
                  id: "meuQrCode",
                  icone: "qr-code-outline",
                  corIcone: "#0081c9",
                  label: t("configuracoes.vinculos.meuQrCode"),
                  sublabel: t("configuracoes.vinculos.meuQrCodeSub"),
                  tipo: "nav" as const,
                  onPress: () => router.push("./meu-qrcode"),
                },
              ]
            : [
                {
                  id: "vincular",
                  icone: "qr-code",
                  corIcone: "#004080",
                  label: t("configuracoes.vinculos.vincular"),
                  sublabel: t("configuracoes.vinculos.vincularSub"),
                  tipo: "nav" as const,
                  onPress: () => router.push("./vincular"),
                },
              ]),
        ])}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.seguranca")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(segurancaItens)}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.plano")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(planoItens)}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.notificacoes")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(notificacoesItens)}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.preferencias")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(preferenciasItens)}

        <SecaoTitulo
          titulo={t("configuracoes.secoes.suporte")}
          cores={cores}
          fs={fs}
        />
        {renderSecao(suporteItens)}

        <TouchableOpacity
          style={[
            styles.btnSair,
            { backgroundColor: cores.fundoCard, borderColor: cores.borda },
          ]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out" size={22} color="#CC0000" />
          <Text style={styles.btnSairTexto}>{t("configuracoes.sair")}</Text>
        </TouchableOpacity>

        {/* BOTÃO DE EXCLUIR CONTA */}
        <TouchableOpacity
          style={[
            styles.btnExcluir,
            {
              backgroundColor: cores.fundoCard,
              borderColor: "#FF3B30",
              marginTop: 12,
            },
          ]}
          onPress={() => handleExcluirConta()}
        >
          <Ionicons name="trash-outline" size={22} color="#FF3B30" />
          <Text style={[styles.btnExcluirTexto, { color: "#FF3B30" }]}>
            {t("configuracoes.excluirConta", "Excluir Minha Conta")}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* MODAL FAQ */}
      <Modal
        visible={modalAtivo === "faq"}
        animationType="slide"
        onRequestClose={() => setModalAtivo(null)}
      >
        <SafeAreaView
          style={[styles.modalContainer, { backgroundColor: cores.fundo }]}
        >
          <View
            style={[
              styles.modalHeader,
              {
                backgroundColor: cores.headerBg,
                borderBottomColor: cores.headerBorda,
              },
            ]}
          >
            <Text
              style={[
                styles.modalTitulo,
                { color: cores.primaria, fontSize: fs(18) },
              ]}
            >
              {t("configuracoes.modais.faqTitulo")}
            </Text>
            <TouchableOpacity onPress={() => setModalAtivo(null)}>
              <Ionicons name="close" size={26} color={cores.primaria} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalConteudo}>
            {FAQ_ITENS.map((item, i) => (
              <View
                key={i}
                style={[styles.faqItem, { backgroundColor: cores.fundoCard }]}
              >
                <View style={styles.faqPerguntaRow}>
                  <Ionicons
                    name="help-circle"
                    size={18}
                    color={cores.primaria}
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                  <Text
                    style={[
                      styles.faqPergunta,
                      { color: cores.texto, fontSize: fs(14) },
                    ]}
                  >
                    {t(item.q)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.faqResposta,
                    { color: cores.textoSub, fontSize: fs(13) },
                  ]}
                >
                  {t(item.r)}
                </Text>
              </View>
            ))}
            <TouchableOpacity
              style={[
                styles.faqContato,
                {
                  backgroundColor: cores.primaria + "18",
                  borderColor: cores.primaria + "40",
                },
              ]}
              onPress={() => {
                setModalAtivo(null);
                Linking.openURL(
                  "mailto:suporte@remedioja.com.br?subject=Suporte%20RemédioJá",
                );
              }}
            >
              <Ionicons name="mail" size={18} color={cores.primaria} />
              <Text
                style={[
                  styles.faqContatoTexto,
                  { color: cores.primaria, fontSize: fs(14) },
                ]}
              >
                {t("configuracoes.modais.faqContato")}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* MODAL POLÍTICA DE PRIVACIDADE */}
      <Modal
        visible={modalAtivo === "privacidade"}
        animationType="slide"
        onRequestClose={() => setModalAtivo(null)}
      >
        <SafeAreaView
          style={[styles.modalContainer, { backgroundColor: cores.fundo }]}
        >
          <View
            style={[
              styles.modalHeader,
              {
                backgroundColor: cores.headerBg,
                borderBottomColor: cores.headerBorda,
              },
            ]}
          >
            <Text
              style={[
                styles.modalTitulo,
                { color: cores.primaria, fontSize: fs(18) },
              ]}
            >
              {t("configuracoes.modais.privacidadeTitulo")}
            </Text>
            <TouchableOpacity onPress={() => setModalAtivo(null)}>
              <Ionicons name="close" size={26} color={cores.primaria} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalConteudo}>
            <Text
              style={[
                styles.privacidadeTexto,
                { color: cores.texto, fontSize: fs(14) },
              ]}
            >
              {t(POLITICA_PRIVACIDADE)}
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* MODAL TAMANHO DE FONTE */}
      <Modal
        visible={modalAtivo === "fonte"}
        animationType="fade"
        transparent
        onRequestClose={() => setModalAtivo(null)}
      >
        <View style={styles.fonteOverlay}>
          <View
            style={[styles.fonteCard, { backgroundColor: cores.fundoCard }]}
          >
            <Text
              style={[
                styles.fonteTitulo,
                { color: cores.primaria, fontSize: fs(17) },
              ]}
            >
              {t("configuracoes.modais.fonteTitulo")}
            </Text>
            {OPCOES_FONTE.map((op) => (
              <TouchableOpacity
                key={op.valor}
                style={[
                  styles.fonteOpcao,
                  tamanhoFonte === op.valor && {
                    backgroundColor: cores.primaria + "18",
                  },
                ]}
                onPress={() => {
                  setTamanhoFonte(op.valor);
                  setModalAtivo(null);
                }}
              >
                <Text
                  style={[
                    { fontSize: op.exemplo },
                    tamanhoFonte === op.valor
                      ? { color: cores.primaria, fontWeight: "700" }
                      : { color: cores.texto },
                  ]}
                >
                  {op.label}
                </Text>
                {tamanhoFonte === op.valor && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={cores.primaria}
                  />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => setModalAtivo(null)}
              style={[
                styles.fonteCancelar,
                { borderTopColor: cores.separador },
              ]}
            >
              <Text style={[{ color: cores.textoMuted, fontSize: fs(15) }]}>
                {t("configuracoes.modais.cancelar")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <BarraNavegacao notificacoesNaoLidas={notifNaoLidas} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E8ECF2",
  },
  btnVoltar: { padding: 4 },
  titulo: { fontSize: 18, fontWeight: "bold", color: "#004080" },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  perfilCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    alignItems: "center",
  },
  avatarContainer: { position: "relative", marginRight: 16 },
  avatarFoto: { width: 70, height: 70, borderRadius: 35 },
  avatarCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#E8F4FD",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#004080",
  },
  avatarEditBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#004080",
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  perfilInfo: { flex: 1 },
  perfilNome: { fontSize: 18, fontWeight: "bold", color: "#004080" },
  perfilEmail: { fontSize: 13, color: "#666", marginTop: 2, marginBottom: 8 },
  planoBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8E1",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
    gap: 4,
  },
  planoTexto: { fontSize: 12, color: "#8A6500", fontWeight: "600" },
  secaoTitulo: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#888",
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
    marginTop: 8,
  },
  secaoCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    overflow: "hidden",
  },
  opcaoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  opcaoIconeBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  opcaoInfo: { flex: 1 },
  opcaoLabel: { fontSize: 15, color: "#222", fontWeight: "500" },
  opcaoSublabel: { fontSize: 12, color: "#888", marginTop: 1 },
  opcaoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  opcaoBadgeTexto: { fontSize: 11, color: "white", fontWeight: "bold" },
  divisor: {
    height: 1,
    backgroundColor: "#F0F2F5",
    marginLeft: 68,
  },
  btnSair: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 16,
    marginBottom: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    gap: 8,
    borderWidth: 1,
    borderColor: "#E0E4EC",
  },
  btnSairTexto: { fontSize: 16, color: "#CC0000", fontWeight: "bold" },
  // Modais
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  modalTitulo: { fontWeight: "bold" },
  modalConteudo: { padding: 20, paddingBottom: 40 },
  faqItem: { borderRadius: 14, padding: 16, marginBottom: 12 },
  faqPerguntaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  faqPergunta: { fontWeight: "700", flex: 1 },
  faqResposta: { lineHeight: 20, paddingLeft: 26 },
  faqContato: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginTop: 8,
  },
  faqContatoTexto: { fontWeight: "600", flex: 1 },
  privacidadeTexto: { lineHeight: 22 },
  fonteOverlay: {
    flex: 1,
    backgroundColor: "#00000060",
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  fonteCard: {
    borderRadius: 20,
    overflow: "hidden",
    width: "100%",
    maxWidth: 340,
  },
  fonteTitulo: {
    fontWeight: "bold",
    textAlign: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  fonteOpcao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  fonteCancelar: {
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  btnExcluir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#FF3B30",
    marginTop: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    gap: 8,
  },
  btnExcluirTexto: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
