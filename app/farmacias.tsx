import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarraNavegacao from "../src/RemedioJa/components/BarraNavegacao";
import { useTema } from "../src/RemedioJa/contexts/TemaContext";
import {
  Farmacia,
  alternarFavorita,
  atualizarFarmacia,
  buscarFarmacias,
  criarFarmacia,
  deletarFarmacia,
} from "../src/RemedioJa/database/farmacia_db";
import {
  Coordenadas,
  FarmaciaProxima,
  buscarFarmaciasProximas,
  calcularDistanciaKm,
  formatarDistancia,
  geocodificarEndereco,
  obterLocalizacao,
} from "../src/RemedioJa/services/geolocation";

type Filtro = "TODAS" | "PARCEIRAS" | "FAVORITAS" | "PROXIMAS";
type FormFarmacia = {
  nome: string;
  endereco: string;
  telefone: string;
  horario: string;
  especialidade: string;
};
const FORM_VAZIO: FormFarmacia = {
  nome: "",
  endereco: "",
  telefone: "",
  horario: "",
  especialidade: "",
};

function estaAbertaAgora(horario: string): boolean {
  if (!horario) return true;
  const h = horario.toLowerCase().trim();
  if (h === "24 horas" || h === "24h" || h === "aberto 24h") return true;
  const match = horario.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
  if (!match) return true;
  const agora = new Date();
  const mins = agora.getHours() * 60 + agora.getMinutes();
  const abre = parseInt(match[1]) * 60 + parseInt(match[2]);
  const fecha = parseInt(match[3]) * 60 + parseInt(match[4]);
  if (fecha < abre) return mins >= abre || mins < fecha;
  return mins >= abre && mins < fecha;
}

function formatarTelefone(tel: string): string {
  const nums = tel.replace(/\D/g, "");
  if (nums.length === 11)
    return (
      "(" + nums.slice(0, 2) + ") " + nums.slice(2, 7) + "-" + nums.slice(7)
    );
  if (nums.length === 10)
    return (
      "(" + nums.slice(0, 2) + ") " + nums.slice(2, 6) + "-" + nums.slice(6)
    );
  return tel;
}

export default function FarmaciasScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const isWeb = Platform.OS === "web";
  const fs = (b: number) => b * escalaFonte;

  const [farmacias, setFarmacias] = useState<Farmacia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("TODAS");
  const [modalVisivel, setModalVisivel] = useState(false);
  const [editando, setEditando] = useState<Farmacia | null>(null);
  const [form, setForm] = useState<FormFarmacia>(FORM_VAZIO);
  const [localizacao, setLocalizacao] = useState<Coordenadas | null>(null);
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [farmaciasProximas, setFarmaciasProximas] = useState<FarmaciaProxima[]>(
    [],
  );
  const [buscandoProximas, setBuscandoProximas] = useState(false);

  const carregarFarmacias = useCallback(
    async (loc?: Coordenadas | null) => {
      if (isWeb) {
        setCarregando(false);
        return;
      }
      setCarregando(true);
      try {
        let lista = await buscarFarmacias();
        const posicao = loc ?? localizacao;

        // Se tiver GPS ativo, geocodifica em background as farmácias sem coordenadas
        if (posicao) {
          const semCoords = lista.filter(
            (f) => f.latitude == null || f.longitude == null,
          );
          if (semCoords.length > 0) {
            await Promise.all(
              semCoords.map(async (f) => {
                const coords = await geocodificarEndereco(f.endereco);
                if (coords) {
                  await atualizarFarmacia(f.id, {
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                  });
                }
              }),
            );
            // Rebusca após atualizar as coords
            lista = await buscarFarmacias();
          }
        }

        const comDistancia = lista.map((f) => ({
          ...f,
          distanciaKm:
            posicao && f.latitude != null && f.longitude != null
              ? calcularDistanciaKm(
                  posicao.latitude,
                  posicao.longitude,
                  f.latitude,
                  f.longitude,
                )
              : undefined,
        }));
        if (posicao)
          comDistancia.sort(
            (a, b) => (a.distanciaKm ?? 9999) - (b.distanciaKm ?? 9999),
          );
        setFarmacias(comDistancia);
      } catch (e) {
        console.error("Erro ao carregar farmacias:", e);
        Alert.alert("Erro", "Nao foi possivel carregar as farmacias.");
      } finally {
        setCarregando(false);
      }
    },
    [isWeb, localizacao],
  );

  useFocusEffect(
    useCallback(() => {
      carregarFarmacias();
    }, [carregarFarmacias]),
  );

  const ativarGps = async () => {
    if (isWeb) return;
    setBuscandoGps(true);
    try {
      const loc = await obterLocalizacao();
      if (loc) {
        setLocalizacao(loc);
        setFiltro("PROXIMAS");
        await carregarFarmacias(loc);
        setBuscandoProximas(true);
        try {
          const proximas = await buscarFarmaciasProximas(
            loc.latitude,
            loc.longitude,
          );
          setFarmaciasProximas(proximas);
        } catch {
          Alert.alert(
            "Serviço indisponível",
            "Não foi possível buscar farmácias próximas no momento. O serviço de mapas pode estar sobrecarregado. Tente novamente em alguns instantes.",
            [
              { text: "OK" },
              {
                text: "Tentar novamente",
                onPress: async () => {
                  try {
                    setBuscandoProximas(true);
                    const proximas = await buscarFarmaciasProximas(
                      loc.latitude,
                      loc.longitude,
                    );
                    setFarmaciasProximas(proximas);
                  } catch {
                    Alert.alert(
                      "Erro",
                      "Serviço ainda indisponível. Tente mais tarde.",
                    );
                  } finally {
                    setBuscandoProximas(false);
                  }
                },
              },
            ],
          );
        } finally {
          setBuscandoProximas(false);
        }
      } else
        Alert.alert(
          "Localizacao indisponivel",
          "Verifique as permissoes do app.",
        );
    } finally {
      setBuscandoGps(false);
    }
  };

  // No filtro PROXIMAS mostra farmácias reais do OpenStreetMap, nos demais mostra as do banco local
  const farmaciasFiltradas: (Farmacia | FarmaciaProxima)[] =
    filtro === "PROXIMAS"
      ? farmaciasProximas.filter((f) => {
          const termo = busca.toLowerCase();
          return (
            !busca ||
            f.nome.toLowerCase().includes(termo) ||
            f.endereco.toLowerCase().includes(termo)
          );
        })
      : farmacias.filter((f) => {
          const termo = busca.toLowerCase();
          const matchBusca =
            !busca ||
            f.nome.toLowerCase().includes(termo) ||
            f.endereco.toLowerCase().includes(termo) ||
            (f.especialidade ?? "").toLowerCase().includes(termo);
          const matchFiltro =
            filtro === "TODAS" ||
            (filtro === "PARCEIRAS" && f.parceira) ||
            (filtro === "FAVORITAS" && f.favorita);
          return matchBusca && matchFiltro;
        });

  const isFarmaciaLocal = (f: Farmacia | FarmaciaProxima): f is Farmacia =>
    typeof (f as Farmacia).parceira === "boolean";

  const handleFavoritar = async (id: number) => {
    const novo = await alternarFavorita(id);
    setFarmacias((prev) =>
      prev.map((f) => (f.id === id ? { ...f, favorita: novo } : f)),
    );
  };

  const handleLigar = (telefone: string) => {
    const nums = telefone.replace(/\D/g, "");
    if (!nums) {
      Alert.alert("Telefone", "Esta farmacia nao tem telefone cadastrado.");
      return;
    }
    Linking.openURL("tel:" + nums);
  };

  const handleRota = (f: Farmacia | FarmaciaProxima) => {
    const url =
      f.latitude != null && f.longitude != null
        ? "https://www.google.com/maps/dir/?api=1&destination=" +
          f.latitude +
          "," +
          f.longitude
        : "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(f.endereco);
    Linking.openURL(url);
  };

  const handleDeletar = (f: Farmacia) => {
    if (f.parceira) {
      Alert.alert(
        "Nao permitido",
        "Farmacias parceiras nao podem ser removidas.",
      );
      return;
    }
    Alert.alert(
      "Remover Farmacia",
      'Deseja remover "' + f.nome + '" da lista?',
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            await deletarFarmacia(f.id);
            setFarmacias((prev) => prev.filter((x) => x.id !== f.id));
          },
        },
      ],
    );
  };

  const abrirModal = (farmacia?: Farmacia) => {
    if (farmacia) {
      setEditando(farmacia);
      setForm({
        nome: farmacia.nome,
        endereco: farmacia.endereco,
        telefone: farmacia.telefone ?? "",
        horario: farmacia.horario ?? "",
        especialidade: farmacia.especialidade ?? "",
      });
    } else {
      setEditando(null);
      setForm(FORM_VAZIO);
    }
    setModalVisivel(true);
  };

  const handleSalvar = async () => {
    if (!form.nome.trim()) {
      Alert.alert(
        t("farmacias.alertas.atencao"),
        t("farmacias.alertas.nomeObrigatorio"),
      );
      return;
    }
    if (!form.endereco.trim()) {
      Alert.alert(
        t("farmacias.alertas.atencao"),
        t("farmacias.alertas.enderecoObrigatorio"),
      );
      return;
    }
    try {
      // Tenta geocodificar o endereço para calcular distância depois
      const coords = await geocodificarEndereco(form.endereco.trim());

      if (editando) {
        await atualizarFarmacia(editando.id, {
          nome: form.nome.trim(),
          endereco: form.endereco.trim(),
          telefone: form.telefone.trim(),
          horario: form.horario.trim(),
          especialidade: form.especialidade.trim() || undefined,
          latitude: coords?.latitude ?? editando.latitude ?? undefined,
          longitude: coords?.longitude ?? editando.longitude ?? undefined,
        });
      } else {
        await criarFarmacia({
          nome: form.nome.trim(),
          endereco: form.endereco.trim(),
          telefone: form.telefone.trim(),
          horario: form.horario.trim(),
          especialidade: form.especialidade.trim() || undefined,
          latitude: coords?.latitude,
          longitude: coords?.longitude,
        });
      }

      // Recarrega do banco para garantir que distanciaKm é calculado com GPS atual
      await carregarFarmacias(localizacao);
      setModalVisivel(false);
      setForm(FORM_VAZIO);
      setEditando(null);
    } catch {
      Alert.alert(
        t("farmacias.alertas.atencao"),
        t("farmacias.alertas.erroSalvar"),
      );
    }
  };

  const filtrosBotoes: { valor: Filtro; label: string; icone: any }[] = [
    { valor: "TODAS", label: t("farmacias.filtros.todas"), icone: "list" },
    {
      valor: "PARCEIRAS",
      label: t("farmacias.filtros.parceiras"),
      icone: "ribbon",
    },
    {
      valor: "FAVORITAS",
      label: t("farmacias.filtros.favoritas"),
      icone: "heart",
    },
    ...(localizacao
      ? [
          {
            valor: "PROXIMAS" as Filtro,
            label: t("farmacias.filtros.proximas"),
            icone: "navigate",
          },
        ]
      : []),
  ];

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
        <Text
          style={[styles.titulo, { color: cores.primaria, fontSize: fs(18) }]}
        >
          {t("farmacias.titulo")}
        </Text>
        {!isWeb ? (
          <TouchableOpacity onPress={() => abrirModal()} style={styles.btnAdd}>
            <Ionicons
              name="add-circle-outline"
              size={26}
              color={cores.secundaria}
            />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 32 }} />
        )}
      </View>

      <View
        style={[styles.buscaContainer, { backgroundColor: cores.fundoCard }]}
      >
        <Ionicons
          name="search"
          size={18}
          color={cores.textoMuted}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={[styles.inputBusca, { color: cores.texto, fontSize: fs(14) }]}
          placeholder={t("farmacias.buscarPlaceholder")}
          placeholderTextColor={cores.textoMuted}
          value={busca}
          onChangeText={setBusca}
        />
        {busca.length > 0 && (
          <TouchableOpacity onPress={() => setBusca("")}>
            <Ionicons name="close-circle" size={18} color={cores.textoMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View
        style={[
          styles.gpsBanner,
          {
            backgroundColor: localizacao ? "#E8F5E9" : cores.fundoCard,
            borderColor: localizacao ? "#81C784" : cores.borda,
          },
        ]}
      >
        <Ionicons
          name={localizacao ? "location" : "location-outline"}
          size={22}
          color={localizacao ? "#2E7D32" : cores.textoSub}
        />
        <Text
          style={[
            styles.gpsTexto,
            {
              color: localizacao ? "#2E7D32" : cores.texto,
              fontSize: fs(13),
              flex: 1,
              marginLeft: 10,
            },
          ]}
        >
          {localizacao ? t("farmacias.gps.ativo") : t("farmacias.gps.inativo")}
        </Text>
        {!isWeb && (
          <TouchableOpacity
            style={[
              styles.btnGps,
              { backgroundColor: localizacao ? "#2E7D32" : cores.primaria },
            ]}
            onPress={
              localizacao
                ? () => {
                    setLocalizacao(null);
                    setFiltro("TODAS");
                    setFarmaciasProximas([]);
                  }
                : ativarGps
            }
            disabled={buscandoGps}
          >
            <Ionicons
              name={localizacao ? "close" : "navigate"}
              size={14}
              color="white"
            />
            <Text style={[styles.btnGpsTexto, { fontSize: fs(12) }]}>
              {buscandoGps
                ? "..."
                : localizacao
                  ? t("farmacias.gps.desativar")
                  : t("farmacias.gps.ativar")}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtrosRow}
        style={{ maxHeight: 52 }}
      >
        {filtrosBotoes.map((f) => (
          <TouchableOpacity
            key={f.valor}
            style={[
              styles.filtroBotao,
              { backgroundColor: cores.fundoCard, borderColor: cores.borda },
              filtro === f.valor && {
                backgroundColor: cores.primaria,
                borderColor: cores.primaria,
              },
            ]}
            onPress={() => setFiltro(f.valor)}
          >
            <Ionicons
              name={f.icone}
              size={13}
              color={filtro === f.valor ? "white" : cores.textoSub}
            />
            <Text
              style={[
                styles.filtroTexto,
                {
                  color: filtro === f.valor ? "white" : cores.textoSub,
                  fontSize: fs(12),
                },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isWeb ? (
        <View style={styles.vazio}>
          <Ionicons
            name="phone-portrait-outline"
            size={56}
            color={cores.textoMuted}
          />
          <Text
            style={[
              styles.vazioTexto,
              { color: cores.textoMuted, fontSize: fs(15) },
            ]}
          >
            {t("farmacias.avisoWeb")}
          </Text>
        </View>
      ) : carregando ? (
        <View style={styles.vazio}>
          <ActivityIndicator size="large" color={cores.primaria} />
          <Text
            style={[
              styles.vazioTexto,
              { color: cores.textoMuted, fontSize: fs(14) },
            ]}
          >
            {t("farmacias.carregando")}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.lista}
          contentContainerStyle={styles.listaContent}
          showsVerticalScrollIndicator={false}
        >
          {farmaciasFiltradas.length === 0 ? (
            <View style={styles.vazio}>
              <Ionicons
                name="storefront-outline"
                size={64}
                color={cores.textoMuted}
              />
              <Text
                style={[
                  styles.vazioTexto,
                  { color: cores.textoMuted, fontSize: fs(15) },
                ]}
              >
                {t("farmacias.nenhuma")}
              </Text>
              {filtro !== "TODAS" ? (
                <TouchableOpacity
                  onPress={() => {
                    setFiltro("TODAS");
                    setBusca("");
                  }}
                >
                  <Text
                    style={[
                      {
                        color: cores.secundaria,
                        fontWeight: "600",
                        fontSize: fs(14),
                      },
                    ]}
                  >
                    {t("farmacias.limparFiltros")}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.btnAdicionarVazio,
                    { backgroundColor: cores.primaria },
                  ]}
                  onPress={() => abrirModal()}
                >
                  <Text
                    style={[
                      styles.btnAdicionarVazioTexto,
                      { fontSize: fs(14) },
                    ]}
                  >
                    {t("farmacias.adicionar")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <>
              <Text
                style={[
                  styles.resultadosTexto,
                  { color: cores.textoMuted, fontSize: fs(12) },
                ]}
              >
                {t("farmacias.resultados", {
                  count: farmaciasFiltradas.length,
                })}
              </Text>
              {buscandoProximas && filtro === "PROXIMAS" ? (
                <View style={styles.vazio}>
                  <ActivityIndicator size="large" color={cores.primaria} />
                  <Text
                    style={[
                      styles.vazioTexto,
                      { color: cores.textoMuted, fontSize: fs(14) },
                    ]}
                  >
                    Buscando farmácias próximas...
                  </Text>
                </View>
              ) : (
                farmaciasFiltradas.map((f) => {
                  const local = isFarmaciaLocal(f);
                  const aberta = local
                    ? estaAbertaAgora((f as Farmacia).horario)
                    : estaAbertaAgora(f.horario);
                  const telefone = local
                    ? (f as Farmacia).telefone
                    : f.telefone;
                  const horario = local ? (f as Farmacia).horario : f.horario;
                  const parceira = local ? (f as Farmacia).parceira : false;
                  const favorita = local ? (f as Farmacia).favorita : false;
                  const especialidade = local
                    ? (f as Farmacia).especialidade
                    : null;
                  const desconto = local ? (f as Farmacia).desconto : null;
                  return (
                    <View
                      key={f.id}
                      style={[
                        styles.card,
                        { backgroundColor: cores.fundoCard },
                      ]}
                    >
                      <View style={styles.cardHeader}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text
                            style={[
                              styles.cardNome,
                              { color: cores.primaria, fontSize: fs(15) },
                            ]}
                          >
                            {f.nome}
                          </Text>
                          <View style={styles.badgesRow}>
                            {!local && (
                              <View
                                style={[
                                  styles.badgeParceira,
                                  { backgroundColor: "#E3F2FD" },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.badgeParceiraTexto,
                                    { color: "#1565C0", fontSize: fs(11) },
                                  ]}
                                >
                                  OpenStreetMap
                                </Text>
                              </View>
                            )}
                            {parceira && (
                              <View style={styles.badgeParceira}>
                                <Text
                                  style={[
                                    styles.badgeParceiraTexto,
                                    { fontSize: fs(11) },
                                  ]}
                                >
                                  Parceira{desconto ? " - " + desconto : ""}
                                </Text>
                              </View>
                            )}
                            {especialidade ? (
                              <View
                                style={[
                                  styles.badgeEsp,
                                  { backgroundColor: cores.badgeFundo },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.badgeEspTexto,
                                    { color: cores.primaria, fontSize: fs(11) },
                                  ]}
                                >
                                  {especialidade}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                        </View>
                        <View style={styles.cardTopo}>
                          {local && (
                            <View
                              style={[
                                styles.statusTag,
                                {
                                  backgroundColor: aberta
                                    ? "#E8F5E9"
                                    : "#FFEBEE",
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusTexto,
                                  {
                                    color: aberta ? "#2E7D32" : "#C62828",
                                    fontSize: fs(11),
                                  },
                                ]}
                              >
                                {aberta
                                  ? t("farmacias.aberta")
                                  : t("farmacias.fechada")}
                              </Text>
                            </View>
                          )}
                          {local && (
                            <TouchableOpacity
                              onPress={() =>
                                handleFavoritar((f as Farmacia).id)
                              }
                              style={styles.btnFavorito}
                            >
                              <Ionicons
                                name={favorita ? "heart" : "heart-outline"}
                                size={20}
                                color={favorita ? "#E53935" : cores.textoMuted}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                      {f.endereco ? (
                        <View style={styles.detalheRow}>
                          <Ionicons
                            name="location-outline"
                            size={14}
                            color={cores.textoMuted}
                          />
                          <Text
                            style={[
                              styles.detalheTexto,
                              { color: cores.textoSub, fontSize: fs(13) },
                            ]}
                          >
                            {f.endereco}
                          </Text>
                        </View>
                      ) : null}
                      {horario ? (
                        <View style={styles.detalheRow}>
                          <Ionicons
                            name="time-outline"
                            size={14}
                            color={cores.textoMuted}
                          />
                          <Text
                            style={[
                              styles.detalheTexto,
                              { color: cores.textoSub, fontSize: fs(13) },
                            ]}
                          >
                            {horario}
                          </Text>
                        </View>
                      ) : null}
                      {telefone ? (
                        <View style={styles.detalheRow}>
                          <Ionicons
                            name="call-outline"
                            size={14}
                            color={cores.textoMuted}
                          />
                          <Text
                            style={[
                              styles.detalheTexto,
                              { color: cores.textoSub, fontSize: fs(13) },
                            ]}
                          >
                            {formatarTelefone(telefone)}
                          </Text>
                        </View>
                      ) : null}
                      {f.distanciaKm != null ? (
                        <View style={styles.detalheRow}>
                          <Ionicons
                            name="navigate-outline"
                            size={14}
                            color={cores.textoMuted}
                          />
                          <Text
                            style={[
                              styles.detalheTexto,
                              {
                                color: cores.secundaria,
                                fontWeight: "600",
                                fontSize: fs(13),
                              },
                            ]}
                          >
                            {formatarDistancia(f.distanciaKm)}
                          </Text>
                        </View>
                      ) : null}
                      <View style={styles.acoesRow}>
                        {telefone ? (
                          <TouchableOpacity
                            style={[
                              styles.btnAcao,
                              {
                                backgroundColor: "#E8F5E9",
                                borderColor: "#A5D6A7",
                              },
                            ]}
                            onPress={() => handleLigar(telefone)}
                          >
                            <Ionicons name="call" size={15} color="#2E7D32" />
                            <Text
                              style={[
                                styles.btnAcaoTexto,
                                { color: "#2E7D32", fontSize: fs(12) },
                              ]}
                            >
                              {t("farmacias.acoes.ligar")}
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={[
                            styles.btnAcao,
                            {
                              backgroundColor: "#E3F2FD",
                              borderColor: "#90CAF9",
                            },
                          ]}
                          onPress={() => handleRota(f)}
                        >
                          <Ionicons name="map" size={15} color="#1565C0" />
                          <Text
                            style={[
                              styles.btnAcaoTexto,
                              { color: "#1565C0", fontSize: fs(12) },
                            ]}
                          >
                            {t("farmacias.acoes.rota")}
                          </Text>
                        </TouchableOpacity>
                        {local && !parceira && (
                          <>
                            <TouchableOpacity
                              style={[
                                styles.btnAcao,
                                {
                                  backgroundColor: cores.fundoInput,
                                  borderColor: cores.borda,
                                },
                              ]}
                              onPress={() => abrirModal(f as Farmacia)}
                            >
                              <Ionicons
                                name="create-outline"
                                size={15}
                                color={cores.primaria}
                              />
                              <Text
                                style={[
                                  styles.btnAcaoTexto,
                                  { color: cores.primaria, fontSize: fs(12) },
                                ]}
                              >
                                {t("farmacias.acoes.editar")}
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.btnAcao,
                                {
                                  backgroundColor: "#FFEBEE",
                                  borderColor: "#FFCDD2",
                                },
                              ]}
                              onPress={() => handleDeletar(f as Farmacia)}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={15}
                                color="#C62828"
                              />
                              <Text
                                style={[
                                  styles.btnAcaoTexto,
                                  { color: "#C62828", fontSize: fs(12) },
                                ]}
                              >
                                {t("farmacias.acoes.remover")}
                              </Text>
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </>
          )}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}

      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisivel(false);
          setForm(FORM_VAZIO);
          setEditando(null);
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setModalVisivel(false);
            setForm(FORM_VAZIO);
            setEditando(null);
          }}
        >
          <View
            style={[styles.modalCard, { backgroundColor: cores.fundoCard }]}
          >
            <View style={styles.modalHeader}>
              <Text
                style={[
                  styles.modalTitulo,
                  { color: cores.primaria, fontSize: fs(17) },
                ]}
              >
                {editando
                  ? t("farmacias.modal.editar")
                  : t("farmacias.modal.nova")}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisivel(false);
                  setForm(FORM_VAZIO);
                  setEditando(null);
                }}
              >
                <Ionicons
                  name="close-circle"
                  size={28}
                  color={cores.textoMuted}
                />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {(
                [
                  {
                    key: "nome",
                    label: t("farmacias.modal.campos.nome"),
                    placeholder: t("farmacias.modal.placeholders.nome"),
                    keyboard: "default",
                  },
                  {
                    key: "endereco",
                    label: t("farmacias.modal.campos.endereco"),
                    placeholder: t("farmacias.modal.placeholders.endereco"),
                    keyboard: "default",
                  },
                  {
                    key: "telefone",
                    label: t("farmacias.modal.campos.telefone"),
                    placeholder: t("farmacias.modal.placeholders.telefone"),
                    keyboard: "phone-pad",
                  },
                  {
                    key: "horario",
                    label: t("farmacias.modal.campos.horario"),
                    placeholder: t("farmacias.modal.placeholders.horario"),
                    keyboard: "default",
                  },
                  {
                    key: "especialidade",
                    label: t("farmacias.modal.campos.especialidade"),
                    placeholder: t(
                      "farmacias.modal.placeholders.especialidade",
                    ),
                    keyboard: "default",
                  },
                ] as const
              ).map(({ key, label, placeholder, keyboard }) => (
                <View key={key} style={styles.inputGroup}>
                  <Text
                    style={[
                      styles.inputLabel,
                      { color: cores.textoSub, fontSize: fs(13) },
                    ]}
                  >
                    {label}
                  </Text>
                  <View
                    style={[
                      styles.inputWrapper,
                      {
                        backgroundColor: cores.fundoInput,
                        borderColor: cores.bordaInput,
                      },
                    ]}
                  >
                    <TextInput
                      style={[
                        styles.input,
                        { color: cores.texto, fontSize: fs(14) },
                      ]}
                      placeholder={placeholder}
                      placeholderTextColor={cores.textoMuted}
                      value={form[key]}
                      onChangeText={(v) => setForm((p) => ({ ...p, [key]: v }))}
                      keyboardType={keyboard as any}
                    />
                  </View>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.btnSalvar, { backgroundColor: cores.primaria }]}
                onPress={handleSalvar}
              >
                <Ionicons name="checkmark-circle" size={20} color="white" />
                <Text style={[styles.btnSalvarTexto, { fontSize: fs(15) }]}>
                  {editando ? "Salvar Alteracoes" : "Adicionar Farmacia"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      <BarraNavegacao />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  btnVoltar: { padding: 4 },
  btnAdd: { padding: 4 },
  titulo: { fontWeight: "bold" },
  buscaContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    marginBottom: 10,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  inputBusca: { flex: 1 },
  gpsBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  gpsTexto: { lineHeight: 18 },
  btnGps: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    marginLeft: 8,
  },
  btnGpsTexto: { color: "white", fontWeight: "bold" },
  filtrosRow: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    alignItems: "center",
  },
  filtroBotao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filtroTexto: { fontWeight: "600" },
  lista: { flex: 1 },
  listaContent: { paddingHorizontal: 16, paddingTop: 8 },
  vazio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 14,
  },
  vazioTexto: { textAlign: "center" },
  btnAdicionarVazio: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  btnAdicionarVazioTexto: { color: "white", fontWeight: "bold" },
  resultadosTexto: { marginBottom: 10, fontStyle: "italic" },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  cardTopo: { alignItems: "flex-end", gap: 6 },
  cardNome: { fontWeight: "bold", marginBottom: 6 },
  badgesRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  badgeParceira: {
    backgroundColor: "#FFF8E1",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeParceiraTexto: { color: "#8A6500", fontWeight: "bold" },
  badgeEsp: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeEspTexto: { fontWeight: "600" },
  statusTag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  statusTexto: { fontWeight: "bold" },
  btnFavorito: { padding: 2 },
  detalheRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 6,
  },
  detalheTexto: { flex: 1 },
  acoesRow: { flexDirection: "row", marginTop: 12, gap: 8, flexWrap: "wrap" },
  btnAcao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  btnAcaoTexto: { fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitulo: { fontWeight: "bold" },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontWeight: "600", marginBottom: 6 },
  inputWrapper: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 2,
  },
  input: { paddingVertical: 10 },
  btnSalvar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 8,
    gap: 8,
  },
  btnSalvarTexto: { color: "white", fontWeight: "bold" },
});
