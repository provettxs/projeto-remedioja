import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp } from "@react-native-firebase/app";
import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    query,
    serverTimestamp,
    where,
} from "@react-native-firebase/firestore";
import {
    BarcodeScanningResult,
    CameraView,
    useCameraPermissions,
} from "expo-camera";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../src/RemedioJa/contexts/TemaContext";
import { UserService } from "../src/RemedioJa/database/databaseService";

type TipoVinculo = "cuidador" | "medico" | null;

const CHAVES: Record<NonNullable<TipoVinculo>, string> = {
    cuidador: "@dados_cuidador",
    medico: "@dados_medico",
};

const SCAN_JANELA = 250;
const SCAN_CANTO = 24;

export default function VincularScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { cores, escalaFonte } = useTema();
    const [permission, requestPermission] = useCameraPermissions();

    // Estados de controle de perfil
    const [perfilLogado, setPerfilLogado] = useState<
        "idoso" | "cuidador" | "medico" | null
    >(null);
    const [usuarioAtual, setUsuarioAtual] = useState<any>(null);
    const [carregandoSessao, setCarregandoSessao] = useState(true);

    const [tipoSelecionado, setTipoSelecionado] = useState<TipoVinculo>(null);
    const [modoEntrada, setModoEntrada] = useState<"qr" | "codigo" | null>(null);
    const [codigo, setCodigo] = useState("");
    const [processando, setProcessando] = useState(false);
    const [scanAtivo, setScanAtivo] = useState(true);

    const fs = (b: number) => b * escalaFonte;

    // Carrega e identifica quem está usando o aplicativo
    useEffect(() => {
        const checarSessao = async () => {
            try {
                let json = await AsyncStorage.getItem("@sessao_ativa");

                if (!json) {
                    json = await AsyncStorage.getItem("@sessao_active");
                }

                if (json) {
                    const usuario = JSON.parse(json);
                    const tipoNormalizado = (usuario.tipo || "").toLowerCase() as
                        | "idoso"
                        | "cuidador"
                        | "medico";

                    setPerfilLogado(tipoNormalizado);
                    setUsuarioAtual(usuario);

                    if (tipoNormalizado === "cuidador") {
                        setTipoSelecionado("cuidador");
                    }
                }
            } catch (e) {
                console.error("Erro ao ler sessão na tela Vincular", e);
            } finally {
                setCarregandoSessao(false);
            }
        };
        checarSessao();
    }, []);

    const processarCodigo = async (raw: string) => {
        if (processando) return;

        if (perfilLogado === "idoso" && !tipoSelecionado) {
            Alert.alert(t("common.atencao"), t("vincular.alertas.selecioneTipo"));
            return;
        }

        setProcessando(true);
        setScanAtivo(false);
        const limpo = raw.trim().toUpperCase();

        // Vínculo via Banco SQLite (Formatos RJ-XXXXXX) ──
        if (/^RJ-[A-Z0-9]{6}$/.test(limpo)) {
            try {
                if (!usuarioAtual) {
                    throw new Error("Usuário atual não carregado na sessão.");
                }

                console.log(
                    `[Firestore] Buscando proprietário do código ${limpo} na nuvem...`,
                );
                const dbFirestore = getFirestore(getApp());
                const usuariosRef = collection(dbFirestore, "usuarios");
                const q = query(usuariosRef, where("qr_code", "==", limpo));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    Alert.alert(
                        t("common.erro"),
                        "Código não encontrado na nuvem. Verifique se o código está correto.",
                        [
                            {
                                text: "OK",
                                onPress: () => {
                                    setProcessando(false);
                                    setScanAtivo(true);
                                },
                            },
                        ],
                    );
                    return;
                }

                
                const alvoDoc = querySnapshot.docs[0];
                const alvoDadosNuvem = alvoDoc.data();
                const alvoIdReal = Number(alvoDoc.id);
                const alvoNomeReal = alvoDadosNuvem.nome || "Usuário Cadastrado";

                console.log(
                    `[Firestore] Usuário alvo encontrado: ${alvoNomeReal} (ID: ${alvoIdReal})`,
                );

                let resultado: any;

                if (perfilLogado === "cuidador") {
                    console.log(
                        `[Vincular] Cuidador (ID: ${usuarioAtual.id}) vinculando ID de Paciente: ${alvoIdReal}`,
                    );
                    resultado = await UserService.vincularCuidador(
                        String(alvoIdReal),
                        usuarioAtual.id,
                    );
                } else if (perfilLogado === "medico") {
                    console.log(
                        `[Vincular] Médico (ID: ${usuarioAtual.id}) vinculando ID de Paciente: ${alvoIdReal}`,
                    );
                    resultado = await UserService.vincularMedico(
                        String(alvoIdReal),
                        usuarioAtual.id,
                    );
                } else {
                    if (tipoSelecionado === "cuidador") {
                        console.log(
                            `[Vincular] Idoso (ID: ${usuarioAtual.id}) vinculando ID de Cuidador: ${alvoIdReal}`,
                        );
                        resultado = await UserService.vincularCuidador(
                            String(alvoIdReal),
                            usuarioAtual.id,
                        );
                    } else {
                        console.log(
                            `[Vincular] Idoso (ID: ${usuarioAtual.id}) vinculando ID de Médico: ${alvoIdReal}`,
                        );
                        resultado = await UserService.vincularMedico(
                            String(alvoIdReal),
                            usuarioAtual.id,
                        );
                    }
                }

                console.log("[Vincular] Resposta recebida do banco local:", resultado);

                if (!resultado || typeof resultado.ok === "undefined") {
                    throw new Error(
                        "O banco local retornou uma resposta vazia ou mal formatada.",
                    );
                }

                if (resultado.ok) {
                    try {
                        
                        let cuidadorId: number | null = null;
                        let medicoId: number | null = null;
                        let idosoId: number | null = null;
                        let idosoNome = "";

                        if (perfilLogado === "cuidador") {
                            cuidadorId = Number(usuarioAtual.id);
                            idosoId = alvoIdReal;
                            idosoNome = alvoNomeReal;
                        } else if (perfilLogado === "medico") {
                            medicoId = Number(usuarioAtual.id);
                            idosoId = alvoIdReal;
                            idosoNome = alvoNomeReal;
                        } else if (perfilLogado === "idoso") {
                            idosoId = Number(usuarioAtual.id);
                            idosoNome = usuarioAtual.nome || "Paciente Cadastrado";

                            if (tipoSelecionado === "cuidador") {
                                cuidadorId = alvoIdReal;
                            } else if (tipoSelecionado === "medico") {
                                medicoId = alvoIdReal;
                            }
                        }

                        console.log(
                            "[Firestore] Sincronizando tabela de vínculo na nuvem...",
                        );

                        await addDoc(collection(dbFirestore, "vinculos"), {
                            token_vinculo: limpo,
                            perfil_solicitante: perfilLogado,
                            tipo_vinculado: tipoSelecionado || "idoso",
                            cuidador_id: cuidadorId,
                            medico_id: medicoId,
                            status: "ATIVO",
                            idoso_id: idosoId,
                            idoso_nome: idosoNome.trim(),
                            criado_em: serverTimestamp(),
                        });

                        console.log(
                            "[Firestore] Sucesso! Coleção 'vinculos' atualizada com IDs numéricos.",
                        );
                    } catch (firebaseError) {
                        console.error(
                            "[Firestore] Erro ao espelhar vínculo:",
                            firebaseError,
                        );
                    }
                }

                Alert.alert(
                    resultado.ok ? t("common.sucesso") : t("common.erro"),
                    resultado.mensagem,
                    [
                        {
                            text: "OK",
                            onPress: () => {
                                if (resultado.ok) {
                                    router.back();
                                } else {
                                    setProcessando(false);
                                    setScanAtivo(true);
                                }
                            },
                        },
                    ],
                );
            } catch (error) {
                console.error("Erro crítico ao processar vínculo no SQLite:", error);
                Alert.alert(t("common.erro"), t("vincular.alertas.erroExecucao"), [
                    {
                        text: t("common.ok"),
                        onPress: () => {
                            setProcessando(false);
                            setScanAtivo(true);
                        },
                    },
                ]);
            }
            return;
        }

        // ── 2. Fluxo Legado: QR Code estruturado em String/JSON ──
        try {
            let dados: Record<string, string> & {
                id?: string;
                codigo?: string;
                nome?: string;
            } = {};

            try {
                dados = JSON.parse(raw);
            } catch {
                if (!raw.startsWith("REMEDIOJA:")) {
                    Alert.alert(t("common.erro"), t("vincular.alertas.codigoInvalido"), [
                        {
                            text: t("common.ok"),
                            onPress: () => {
                                setProcessando(false);
                                setScanAtivo(true);
                            },
                        },
                    ]);
                    return;
                }

                const partes = raw.replace("REMEDIOJA:", "").split(":");
                const tipoNoCodigo = partes[0].toLowerCase();

                if (perfilLogado === "idoso" && tipoNoCodigo !== tipoSelecionado) {
                    Alert.alert(
                        t("common.erro"),
                        t("vincular.alertas.tipoIncorreto", {
                            tipo:
                                tipoNoCodigo === "cuidador"
                                    ? t("vincular.rotulo.cuidador")
                                    : t("vincular.rotulo.medico"),
                        }),
                        [
                            {
                                text: t("common.ok"),
                                onPress: () => {
                                    setProcessando(false);
                                    setScanAtivo(true);
                                },
                            },
                        ],
                    );
                    return;
                }

                partes
                    .slice(1)
                    .join(":")
                    .split("|")
                    .forEach((par) => {
                        const idx = par.indexOf(":");
                        if (idx > -1) {
                            const chave = par.slice(0, idx);
                            const valor = par.slice(idx + 1);
                            dados[chave] = valor;
                        }
                    });
            }

            if (usuarioAtual) {
                const codigoVinculo = dados.codigo || dados.id || limpo;

                if (perfilLogado === "cuidador") {
                    await UserService.vincularCuidador(codigoVinculo, usuarioAtual.id);
                } else {
                    if (tipoSelecionado === "cuidador") {
                        await UserService.vincularCuidador(codigoVinculo, usuarioAtual.id);
                    } else {
                        await UserService.vincularMedico(codigoVinculo, usuarioAtual.id);
                    }
                }

                try {
                    const db = getFirestore(getApp());

                    let legCuidadorId: string | null = null;
                    let legMedicoId: string | null = null;
                    let legIdosoId: string | null = null;

                    if (perfilLogado === "cuidador") {
                        legCuidadorId = String(usuarioAtual.id);
                    } else if (perfilLogado === "medico") {
                        legMedicoId = String(usuarioAtual.id);
                    } else if (perfilLogado === "idoso") {
                        legIdosoId = String(usuarioAtual.id);
                        if (tipoSelecionado === "cuidador") legCuidadorId = codigoVinculo;
                        if (tipoSelecionado === "medico") legMedicoId = codigoVinculo;
                    }

                    await addDoc(collection(db, "vinculos"), {
                        token_vinculo: codigoVinculo,
                        cuidador_id: legCuidadorId,
                        medico_id: legMedicoId,
                        idoso_id: legIdosoId,
                        criado_em: serverTimestamp(),
                    });
                } catch (e) {
                    console.error("[Firestore Legado] Erro ao salvar vínculo:", e);
                }
            }

            const chaveArmazenamento = CHAVES[tipoSelecionado || "cuidador"];
            if (chaveArmazenamento) {
                await AsyncStorage.setItem(chaveArmazenamento, JSON.stringify(dados));
            }

            const rotuloSucesso =
                perfilLogado === "cuidador"
                    ? t("vincular.rotulo.paciente")
                    : tipoSelecionado === "cuidador"
                        ? t("vincular.rotulo.cuidador")
                        : t("vincular.rotulo.medico");

            Alert.alert(
                t("common.sucesso"),
                t("vincular.alertas.vinculadoSucesso", {
                    rotulo: rotuloSucesso,
                    nome: dados.nome || "",
                }),
                [
                    {
                        text: t("common.ok"),
                        onPress: () => {
                            setProcessando(false);
                            setScanAtivo(true);
                            router.back();
                        },
                    },
                ],
            );
        } catch (error) {
            console.error("Erro no fluxo legado:", error);
            Alert.alert(t("common.erro"), t("vincular.alertas.erroExecucao"), [
                {
                    text: "OK",
                    onPress: () => {
                        setProcessando(false);
                        setScanAtivo(true);
                    },
                },
            ]);
        }
    };

    const handleBarCodeScanned = ({ data }: BarcodeScanningResult) => {
        if (!scanAtivo || processando) return;
        processarCodigo(data);
    };

    const confirmarCodigo = () => {
        if (!codigo.trim()) {
            Alert.alert(t("common.atencao"), t("vincular.alertas.codigoObrigatorio"));
            return;
        }
        processarCodigo(codigo.trim());
    };

    if (carregandoSessao) {
        return (
            <View
                style={[
                    styles.container,
                    {
                        backgroundColor: cores.fundo,
                        justifyContent: "center",
                        alignItems: "center",
                    },
                ]}
            >
                <ActivityIndicator size="large" color={cores.primaria} />
            </View>
        );
    }

    if (
        !tipoSelecionado &&
        perfilLogado !== "idoso" &&
        perfilLogado !== "cuidador" &&
        perfilLogado !== "medico"
    ) {
        return (
            <View
                style={[
                    styles.container,
                    {
                        backgroundColor: cores.fundo,
                        justifyContent: "center",
                        alignItems: "center",
                        padding: 24,
                    },
                ]}
            >
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text
                    style={{
                        color: cores.texto,
                        fontWeight: "bold",
                        marginTop: 12,
                        textAlign: "center",
                    }}
                >
                    {t("vincular.naoIdentificado")}
                </Text>
                <Text
                    style={{
                        color: cores.textoSub,
                        fontSize: 12,
                        marginTop: 4,
                        textAlign: "center",
                    }}
                >
                    {t("vincular.logadoComo", {
                        perfil: perfilLogado || t("common.desconhecido"),
                    })}
                </Text>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{
                        marginTop: 20,
                        backgroundColor: cores.primaria,
                        paddingVertical: 10,
                        paddingHorizontal: 24,
                        borderRadius: 12,
                    }}
                >
                    <Text style={{ color: "#FFF", fontWeight: "bold" }}>
                        {t("vincular.voltar")}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    const cor = tipoSelecionado === "medico" ? "#FF6B35" : "#9B59B6";
    const icone = tipoSelecionado === "medico" ? "medical" : "people";

    const rotuloAlvo =
        perfilLogado === "cuidador"
            ? t("vincular.rotulo.paciente")
            : tipoSelecionado === "cuidador"
                ? t("vincular.rotulo.cuidador")
                : t("vincular.rotulo.medico");
    const tituloPasso2 =
        perfilLogado === "cuidador"
            ? t("vincular.adicionarPaciente")
            : t("vincular.opcoesVinculo");

    // ── Passo 1: Selecionar o Tipo de Perfil (EXCLUSIVO DO IDOSO) ──
    if (!tipoSelecionado && perfilLogado === "idoso") {
        return (
            <SafeAreaView
                style={[styles.container, { backgroundColor: cores.fundo }]}
            >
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
                        style={[
                            styles.headerTitulo,
                            { color: cores.primaria, fontSize: fs(18) },
                        ]}
                    >
                        {t("vincular.titulo")}
                    </Text>
                    <View style={{ width: 32 }} />
                </View>

                <View style={styles.selecaoContainer}>
                    <View style={[styles.iconeBg, { backgroundColor: cores.badgeFundo }]}>
                        <Ionicons name="qr-code" size={48} color={cores.primaria} />
                    </View>
                    <Text
                        style={[
                            styles.selecaoTitulo,
                            { color: cores.texto, fontSize: fs(20) },
                        ]}
                    >
                        {t("vincular.perguntaTipo")}
                    </Text>
                    <Text
                        style={[
                            styles.selecaoSub,
                            { color: cores.textoSub, fontSize: fs(14) },
                        ]}
                    >
                        {t("vincular.selecaoDescricao")}
                    </Text>

                    <TouchableOpacity
                        style={[
                            styles.btnTipo,
                            { backgroundColor: "#9B59B620", borderColor: "#9B59B6" },
                        ]}
                        onPress={() => setTipoSelecionado("cuidador")}
                        activeOpacity={0.8}
                    >
                        <View
                            style={[styles.btnTipoIcone, { backgroundColor: "#9B59B620" }]}
                        >
                            <Ionicons name="people" size={32} color="#9B59B6" />
                        </View>
                        <View style={styles.btnTipoTextos}>
                            <Text
                                style={[
                                    styles.btnTipoLabel,
                                    { color: "#9B59B6", fontSize: fs(17) },
                                ]}
                            >
                                {t("vincular.btnCuidador")}
                            </Text>
                            <Text
                                style={[
                                    styles.btnTipoSub,
                                    { color: cores.textoSub, fontSize: fs(13) },
                                ]}
                            >
                                {t("vincular.btnCuidadorSub")}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#9B59B6" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.btnTipo,
                            { backgroundColor: "#FF6B3520", borderColor: "#FF6B35" },
                        ]}
                        onPress={() => setTipoSelecionado("medico")}
                        activeOpacity={0.8}
                    >
                        <View
                            style={[styles.btnTipoIcone, { backgroundColor: "#FF6B3520" }]}
                        >
                            <Ionicons name="medical" size={32} color="#FF6B35" />
                        </View>
                        <View style={styles.btnTipoTextos}>
                            <Text
                                style={[
                                    styles.btnTipoLabel,
                                    { color: "#FF6B35", fontSize: fs(17) },
                                ]}
                            >
                                {t("vincular.btnMedico")}
                            </Text>
                            <Text
                                style={[
                                    styles.btnTipoSub,
                                    { color: cores.textoSub, fontSize: fs(13) },
                                ]}
                            >
                                {t("vincular.btnMedicoSub")}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    //2: Escolher o Método de Entrada
    if (!modoEntrada) {
        return (
            <SafeAreaView
                style={[styles.container, { backgroundColor: cores.fundo }]}
            >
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
                        onPress={() => {
                            console.log("[Navegação] Clicou em voltar. Perfil:", perfilLogado, "Tipo Selecionado:", tipoSelecionado);
                            if (perfilLogado === "idoso" && tipoSelecionado !== null) {
                                setTipoSelecionado(null);
                            } else {
                                if (router.canGoBack()) {
                                    router.back();
                                } else {
                                    router.replace("/");
                                }
                            }
                        }}
                        style={styles.btnVoltar}
                    >
                        <Ionicons name="arrow-back" size={24} color={cores.primaria} />
                    </TouchableOpacity>
                    <Text
                        style={[
                            styles.headerTitulo,
                            { color: cores.primaria, fontSize: fs(18) },
                        ]}
                    >
                        {perfilLogado === "cuidador"
                            ? t("vincular.adicionarPaciente")
                            : t("vincular.opcoesVinculo")}
                    </Text>
                    <View style={{ width: 32 }} />
                </View>

                <View style={styles.selecaoContainer}>
                    <View style={[styles.iconeBg, { backgroundColor: cor + "20" }]}>
                        <Ionicons name={icone} size={48} color={cor} />
                    </View>
                    <Text
                        style={[
                            styles.selecaoTitulo,
                            { color: cores.texto, fontSize: fs(20) },
                        ]}
                    >
                        {tituloPasso2}
                    </Text>

                    {perfilLogado === "cuidador" && (
                        <Text
                            style={[
                                styles.selecaoSub,
                                { color: cores.textoSub, fontSize: fs(14), marginBottom: 8 },
                            ]}
                        >
                            {t("vincular.btnCuidadorSub")}
                        </Text>
                    )}

                    <TouchableOpacity
                        style={[
                            styles.btnTipo,
                            { backgroundColor: cor + "15", borderColor: cor },
                        ]}
                        onPress={() => {
                            if (!permission?.granted) {
                                requestPermission().then((r) => {
                                    if (r.granted) setModoEntrada("qr");
                                });
                            } else {
                                setModoEntrada("qr");
                            }
                        }}
                        activeOpacity={0.8}
                    >
                        <View
                            style={[styles.btnTipoIcone, { backgroundColor: cor + "20" }]}
                        >
                            <Ionicons name="qr-code" size={32} color={cor} />
                        </View>
                        <View style={styles.btnTipoTextos}>
                            <Text
                                style={[styles.btnTipoLabel, { color: cor, fontSize: fs(17) }]}
                            >
                                {t("vincular.usarCamera")}
                            </Text>
                            <Text
                                style={[
                                    styles.btnTipoSub,
                                    { color: cores.textoSub, fontSize: fs(13) },
                                ]}
                            >
                                {t("vincular.cameraSub", {
                                    alvo: rotuloAlvo.toLowerCase(),
                                })}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={cor} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.btnTipo,
                            { backgroundColor: cores.fundoCard, borderColor: cores.borda },
                        ]}
                        onPress={() => setModoEntrada("codigo")}
                        activeOpacity={0.8}
                    >
                        <View
                            style={[
                                styles.btnTipoIcone,
                                { backgroundColor: cores.badgeFundo },
                            ]}
                        >
                            <Ionicons name="keypad" size={32} color={cores.primaria} />
                        </View>
                        <View style={styles.btnTipoTextos}>
                            <Text
                                style={[
                                    styles.btnTipoLabel,
                                    { color: cores.primaria, fontSize: fs(17) },
                                ]}
                            >
                                {t("vincular.digitarCodigo")}
                            </Text>
                            <Text
                                style={[
                                    styles.btnTipoSub,
                                    { color: cores.textoSub, fontSize: fs(13) },
                                ]}
                            >
                                {t("vincular.digitarCodigoSub")}
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={cores.textoMuted}
                        />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // 3a: Escaneamento via Câmera (QR)
    if (modoEntrada === "qr") {
        if (!permission?.granted) {
            return (
                <SafeAreaView
                    style={[styles.container, { backgroundColor: cores.fundo }]}
                >
                    <Stack.Screen options={{ headerShown: false }} />
                    <View style={styles.semPermissao}>
                        <Ionicons name="videocam-off" size={64} color={cores.textoMuted} />
                        <Text
                            style={[
                                styles.semPermissaoTexto,
                                { color: cores.texto, fontSize: fs(16) },
                            ]}
                        >
                            {t("vincular.precisamosCamera")}
                        </Text>
                        <TouchableOpacity
                            style={[styles.btnPermissao, { backgroundColor: cores.primaria }]}
                            onPress={requestPermission}
                        >
                            <Text style={[styles.btnPermissaoTexto, { fontSize: fs(15) }]}>
                                Ativar Câmera
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setModoEntrada(null)}
                            style={{ marginTop: 16 }}
                        >
                            <Text style={{ color: cores.textoMuted, fontSize: fs(14) }}>
                                {t("vincular.voltarOpcoes")}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            );
        }

        return (
            <View style={{ flex: 1, backgroundColor: "#000" }}>
                <Stack.Screen options={{ headerShown: false }} />
                <CameraView
                    style={StyleSheet.absoluteFill}
                    facing="back"
                    onBarcodeScanned={scanAtivo ? handleBarCodeScanned : undefined}
                />

                <View style={styles.scanOverlay} pointerEvents="none">
                    <View style={styles.scanTop} />
                    <View style={styles.scanMeio}>
                        <View style={styles.scanLado} />
                        <View style={styles.scanJanela}>
                            <View
                                style={[
                                    styles.scanCanto,
                                    styles.scanCantoTL,
                                    { borderColor: cor },
                                ]}
                            />
                            <View
                                style={[
                                    styles.scanCanto,
                                    styles.scanCantoTR,
                                    { borderColor: cor },
                                ]}
                            />
                            <View
                                style={[
                                    styles.scanCanto,
                                    styles.scanCantoBL,
                                    { borderColor: cor },
                                ]}
                            />
                            <View
                                style={[
                                    styles.scanCanto,
                                    styles.scanCantoBR,
                                    { borderColor: cor },
                                ]}
                            />
                        </View>
                        <View style={styles.scanLado} />
                    </View>
                    <View style={styles.scanBottom} />
                </View>

                <SafeAreaView style={styles.scanControles}>
                    <TouchableOpacity
                        style={styles.scanBtnVoltar}
                        onPress={() => setModoEntrada(null)}
                    >
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <View style={styles.scanInfo}>
                        <Ionicons name={icone} size={20} color={cor} />
                        <Text style={[styles.scanInfoTexto, { fontSize: fs(14) }]}>
                            {t("vincular.scanInfo", { rotulo: rotuloAlvo })}
                        </Text>
                    </View>
                </SafeAreaView>
            </View>
        );
    }

    // 3b: Entrada de Texto Manual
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
                    onPress={() => setModoEntrada(null)}
                    style={styles.btnVoltar}
                >
                    <Ionicons name="arrow-back" size={24} color={cores.primaria} />
                </TouchableOpacity>
                <Text
                    style={[
                        styles.headerTitulo,
                        { color: cores.primaria, fontSize: fs(18) },
                    ]}
                >
                    {t("vincular.inserirChave")}
                </Text>
                <View style={{ width: 32 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <View style={styles.codigoContainer}>
                    <View style={[styles.iconeBg, { backgroundColor: cor + "20" }]}>
                        <Ionicons name="keypad" size={40} color={cor} />
                    </View>
                    <Text
                        style={[
                            styles.selecaoTitulo,
                            { color: cores.texto, fontSize: fs(18) },
                        ]}
                    >
                        {t("vincular.digiteChave", { alvo: rotuloAlvo.toLowerCase() })}
                    </Text>
                    <Text
                        style={[
                            styles.selecaoSub,
                            { color: cores.textoSub, fontSize: fs(13) },
                        ]}
                    >
                        {t("vincular.inserirCodigoExplicacao")}
                    </Text>

                    <View
                        style={[
                            styles.inputCodigo,
                            {
                                backgroundColor: cores.fundoCard,
                                borderColor: cor,
                                alignItems: "center",
                            },
                        ]}
                    >
                        <Ionicons
                            name="key-outline"
                            size={20}
                            color={cor}
                            style={{ marginRight: 10 }}
                        />
                        <TextInput
                            style={[
                                styles.inputCodigoTexto,
                                { color: cores.texto, fontSize: fs(16) },
                            ]}
                            value={codigo}
                            onChangeText={setCodigo}
                            placeholder={t("vincular.placeholderCodigo")}
                            placeholderTextColor={cores.textoMuted}
                            autoCapitalize="characters"
                            autoCorrect={false}
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.btnConfirmar,
                            { backgroundColor: cor },
                            processando && { opacity: 0.6 },
                        ]}
                        onPress={confirmarCodigo}
                        disabled={processando}
                    >
                        <Ionicons name="checkmark-circle" size={22} color="white" />
                        <Text style={[styles.btnConfirmarTexto, { fontSize: fs(16) }]}>
                            {processando
                                ? t("vincular.validandoChave")
                                : t("vincular.confirmarVinculo", { alvo: rotuloAlvo })}
                        </Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
    headerTitulo: { fontWeight: "bold" },
    selecaoContainer: {
        flex: 1,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
    },
    iconeBg: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    selecaoTitulo: { fontWeight: "bold", textAlign: "center" },
    selecaoSub: { textAlign: "center", lineHeight: 20, paddingHorizontal: 8 },
    btnTipo: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        borderRadius: 18,
        borderWidth: 1.5,
        padding: 16,
        gap: 14,
    },
    btnTipoIcone: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
    },
    btnTipoTextos: { flex: 1 },
    btnTipoLabel: { fontWeight: "700" },
    btnTipoSub: { marginTop: 2 },
    scanOverlay: { ...StyleSheet.absoluteFillObject },
    scanTop: { flex: 1, backgroundColor: "#00000088" },
    scanMeio: { flexDirection: "row", height: SCAN_JANELA },
    scanLado: { flex: 1, backgroundColor: "#00000088" },
    scanJanela: { width: SCAN_JANELA, height: SCAN_JANELA },
    scanBottom: { flex: 1, backgroundColor: "#00000088" },
    scanCanto: {
        position: "absolute",
        width: SCAN_CANTO,
        height: SCAN_CANTO,
        borderWidth: 3,
    },
    scanCantoTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
    scanCantoTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
    scanCantoBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
    scanCantoBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
    scanControles: {
        position: "absolute",
        top: 40,
        left: 20,
        right: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    scanBtnVoltar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#000000aa",
        justifyContent: "center",
        alignItems: "center",
    },
    scanInfo: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#000000aa",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 8,
    },
    scanInfoTexto: { color: "white", flex: 1 },
    semPermissao: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 32,
    },
    semPermissaoTexto: { textAlign: "center", marginTop: 16, marginBottom: 24 },
    btnPermissao: {
        paddingVertical: 12,
        paddingHorizontal: 28,
        borderRadius: 12,
    },
    btnPermissaoTexto: { color: "white", fontWeight: "bold" },
    codigoContainer: {
        flex: 1,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
    },
    inputCodigo: {
        flexDirection: "row",
        borderWidth: 1.5,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        width: "100%",
        marginTop: 8,
    },
    inputCodigoTexto: { flex: 1, height: "100%", fontWeight: "600" },
    btnConfirmar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: 54,
        borderRadius: 16,
        gap: 10,
        marginTop: 12,
    },
    btnConfirmarTexto: { color: "white", fontWeight: "bold" },
});