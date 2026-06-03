import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Print from 'expo-print';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BarraNavegacaoMedico from '../src/RemedioJa/components/BarraNavegacaoMedico';
import { buscarDashboardMedico, buscarPacientesDoMedico, DashboardMedico, } from '../src/RemedioJa/services/medicoDashboardService';
import { Ionicons } from "@expo/vector-icons";


export default function TelaMedico() {
    const { t } = useTranslation();

    const router = useRouter();
    const scrollViewRef = useRef<ScrollView>(null);

    const [medicoId, setMedicoId] = useState<string | number | null>(null);
    const [nomeUsuario, setNomeUsuario] = useState<string>(t("telaMedico.fallback.medico"));
    const [pacientes, setPacientes] = useState<{ id: string | number; nome: string }[]>([]);
    const [idosoSelecionadoId, setIdosoSelecionadoId] = useState<string | number | null>(null);
    const [dados, setDados] = useState<DashboardMedico | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [modalPacientesVisivel, setModalPacientesVisivel] = useState(false);
    const [perfilFoto, setPerfilFoto] = useState<string | null>(null);

    useEffect(() => {
        const carregarUsuarioLogado = async () => {
            try {
                const jsonValue = await AsyncStorage.getItem("@sessao_ativa");
                const usuarioLogado = jsonValue != null ? JSON.parse(jsonValue) : null;

                if (usuarioLogado && usuarioLogado.id) {
                    setMedicoId(usuarioLogado.id);
                    setNomeUsuario(usuarioLogado.nome || t("telaMedico.fallback.medico"));
                    setPerfilFoto(usuarioLogado.foto_perfil || usuarioLogado.foto || null);
                } else {
                    setErro(t("telaMedico.alertas.usuarioNaoIdentificado"));
                    setCarregando(false);
                }
            } catch (error) {
                console.error("Erro ao ler sessão:", error);
            }
        };
        carregarUsuarioLogado();
    }, []);

    function abrirListaPacientes() { setModalPacientesVisivel(true); }
    function fecharListaPacientes() { setModalPacientesVisivel(false); }
    function selecionarPaciente(id: string | number) { setIdosoSelecionadoId(id); setModalPacientesVisivel(false); }

    async function gerarPDF() {
        if (!dados) return;

        const {
            nomeMedico,
            paciente,
            adesao,
            evolucao,
            alertas,
            historico,
            frequenciaSOS,
        } = dados;

        const html = `
    <html>
      <body style="font-family: Arial; padding: 20px;">
        <h1>${t("telaMedico.relatorio.titulo")}</h1>

        <h2>${t("telaMedico.relatorio.medico")} ${nomeMedico}</h2>
        <h3>${t("telaMedico.relatorio.paciente")} ${paciente.nome}</h3>

        <hr/>

        <h2>${t("telaMedico.relatorio.adesao")}</h2>
        <p><strong>${adesao.percentual}%</strong></p>
        <p>${t("telaMedico.relatorio.diasCorretos")}: ${adesao.diasCorretos}</p>
        <p>${t("telaMedico.relatorio.diasComFalha")}: ${adesao.diasFalha}</p>

        <hr/>

        <h2>${t("telaMedico.relatorio.evolucao")}</h2>
        <ul>
          ${evolucao
                .map((e) => `<li>${e.dia} - ${e.percentual}%</li>`)
                .join('')}
        </ul>

        <hr/>

        <h2>${t("telaMedico.relatorio.alertas")}</h2>
        <ul>
          ${alertas.map((a) => `<li>${a}</li>`).join('')}
        </ul>

        <hr/>

        <h2>${t("telaMedico.relatorio.historico")}</h2>
        <ul>
          ${historico.map((h) => `<li>${h.texto}</li>`).join('')}
        </ul>

        <hr/>

        <h2>${t("telaMedico.relatorio.sos")}</h2>
        <p>${t("telaMedico.relatorio.ultimos7Dias")}: ${frequenciaSOS.ultimos7Dias}</p>
        <p>${t("telaMedico.relatorio.ultimos30Dias")}: ${frequenciaSOS.ultimos30Dias}</p>

      </body>
    </html>
  `;

        const { uri } = await Print.printToFileAsync({ html });

        await Sharing.shareAsync(uri);
    }

    async function carregarPacientes() {
        if (!medicoId) return;

        try {
            setCarregando(true);
            setErro('');

            const lista = await buscarPacientesDoMedico(medicoId);
            setPacientes(lista);

            if (lista.length > 0) {
                setIdosoSelecionadoId((atual) => atual ?? lista[0].id);
            } else {
                setDados(null);
                setErro(t("telaMedico.alertas.nenhumPacienteVinculado"));
            }
        } catch (e: any) {
            setErro(t("telaMedico.alertas.erroAoCarregarPacientes"));
        } finally {
            setCarregando(false);
        }
    }

    async function carregarDashboard(idosoId: string | number) {
        if (!medicoId) return;

        try {
            setCarregando(true);
            setErro('');

            const dashboard = await buscarDashboardMedico(medicoId, idosoId);
            setDados(dashboard);
        } catch (e: any) {
            setErro(e.message || t("telaMedico.alertas.erroAoCarregarDashboard"));
        } finally {
            setCarregando(false);
        }
    }

    useFocusEffect(
        useCallback(() => {
            if (medicoId) {
                carregarPacientes();
            }
        }, [medicoId])
    );

    useEffect(() => {
        if (idosoSelecionadoId) {
            carregarDashboard(idosoSelecionadoId);
        }
    }, [idosoSelecionadoId]);

    if (carregando) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0A4C97" />
                <Text style={styles.loadingText}>{t("telaMedico.carregando")}</Text>
            </View>
        );
    }

    const abrirCameraVinculo = () => {
        router.push("/vincular");
    };

    if (erro && !dados) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyMessageText}>
                   {erro} 
                </Text>

                <TouchableOpacity
                    style={styles.fab}
                    activeOpacity={0.85}
                    onPress={abrirCameraVinculo}
                >
                    <Ionicons name="qr-code" size={28} color="#FFFFFF" />                
                </TouchableOpacity>
            </View>
        );
    }

    if (!dados) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>{t("telaMedico.alertas.nenhumDado")}</Text>
            </View>
        );
    }

    const {
        nomeMedico,
        paciente,
        adesao,
        evolucao,
        alertas,
        historico,
        frequenciaSOS,
    } = dados;

    return (
        <View style={styles.container}>
            <ScrollView ref={scrollViewRef} style={styles.scrollArea} contentContainerStyle={styles.content}>
                {/* HEADER COM FOTO DE PERFIL */}
                <View style={styles.header}>
                    <View style={styles.perfilContainer}>
                        <View style={[styles.bordaAvatar, !perfilFoto && { backgroundColor: '#E8EEF7' }]}>
                            {perfilFoto ? (
                                <Image
                                    style={styles.avatarImage}
                                    source={{ uri: perfilFoto }}
                                    onError={() => setPerfilFoto(null)}
                                />
                            ) : (
                                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#004080' }}>
                                    {nomeUsuario ? nomeUsuario.charAt(0).toUpperCase() : 'M'}
                                </Text>
                            )}
                        </View>
                        <View style={styles.textosPerfil}>
                            <Text style={styles.doctorName} numberOfLines={1}>{nomeUsuario}</Text>
                            <Text style={styles.subtextoPerfil}>{t("telaMedico.visaoGeral")}</Text>
                        </View>
                    </View>

                    <View style={styles.selectBox}>
                        <Text style={styles.selectedLabel}>{t("telaMedico.pacienteSelecionado")}:</Text>

                        <TouchableOpacity
                            style={styles.selectedPatientButton}
                            onPress={abrirListaPacientes}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.selectedPatientButtonText}>
                                {paciente.nome} ▼
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Modal
                    visible={modalPacientesVisivel}
                    transparent
                    animationType="fade"
                    onRequestClose={fecharListaPacientes}
                >
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={fecharListaPacientes}
                    >
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>{t("telaMedico.modal.selecionarPaciente")}</Text>

                            {pacientes.map((p) => {
                                const selecionado = p.id === idosoSelecionadoId;

                                return (
                                    <TouchableOpacity
                                        key={p.id}
                                        style={[
                                            styles.patientOption,
                                            selecionado && styles.patientOptionActive,
                                        ]}
                                        onPress={() => selecionarPaciente(p.id)}
                                    >
                                        <Text
                                            style={[
                                                styles.patientOptionText,
                                                selecionado && styles.patientOptionTextActive,
                                            ]}
                                        >
                                            {p.nome}
                                        </Text>

                                        {selecionado && <Text style={styles.checkText}>✓</Text>}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </TouchableOpacity>
                </Modal>

                {/* CARD RESUMO */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>📊 {t("telaMedico.adesao.titulo")}</Text>

                    <View style={styles.centerBox}>
                        <Text
                            style={[
                                styles.percentText,
                                {
                                    color:
                                        adesao.percentual >= 80
                                            ? '#3eed47'
                                            : adesao.percentual >= 50
                                                ? '#FEDF00'
                                                : '#fc1919',
                                },
                            ]}>
                            {adesao.percentual}%
                        </Text>

                        <Text
                            style={[
                                styles.successText,
                                {
                                    color:
                                        adesao.percentual >= 80
                                            ? '#3eed47'
                                            : adesao.percentual >= 50
                                                ? '#FEDF00'
                                                : '#fc1919',
                                },
                            ]}>
                            {adesao.percentual >= 80
                                ? t("telaMedico.adesao.bom")
                                : adesao.percentual >= 50
                                    ? t("telaMedico.adesao.atencao")
                                    : t("telaMedico.adesao.baixa")}
                        </Text>
                    </View>

                    <View style={styles.rowBetween}>
                        <Text style={styles.goodText}>
                            🟢 {adesao.diasCorretos} {t("telaMedico.adesao.diasCorretos")}
                        </Text>
                        <Text style={styles.badText}>
                            🔴 {adesao.diasFalha} {t("telaMedico.adesao.diasComFalha")}
                        </Text>
                    </View>
                </View>

                {/* CARD EVOLUÇÃO */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>📈 {t("telaMedico.evolucao.titulo")}</Text>

                    <View style={styles.chartBox}>
                        {evolucao.length > 0 ? (
                            evolucao.map((item, index) => (
                                <View key={index} style={styles.barWrapper}>
                                    <View
                                        style={[
                                            styles.bar,
                                            {
                                                height: Math.max(12, item.percentual),
                                                backgroundColor:
                                                    item.percentual >= 80
                                                        ? '#3eed47'
                                                        : item.percentual >= 50
                                                            ? '#FEDF00'
                                                            : '#fc1919',
                                            },
                                        ]}
                                    />
                                    <Text style={styles.barLabel}>{item.dia}</Text>
                                </View>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>{t("telaMedico.evolucao.semDados")}</Text>
                        )}
                    </View>
                </View>

                {/* ALERTAS */}
                <View style={styles.alertCard}>
                    <Text style={styles.cardTitle}>🚨 {t("telaMedico.alertas.recentes")}</Text>

                    {alertas.length > 0 ? (
                        alertas.map((alerta, index) => (
                            <Text key={index} style={styles.alertText}>
                                ⚠️ {alerta}
                            </Text>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>{t("telaMedico.alertas.nenhumAlerta")}</Text>
                    )}
                </View>

                {/* HISTÓRICO */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>🕒 {t("telaMedico.historico.titulo")}</Text>

                    {historico.length > 0 ? (
                        historico.map((item) => (
                            <View key={item.id} style={styles.historyItem}>
                                <Text
                                    style={[
                                        styles.historyText,
                                        item.status === 'ok' && styles.historyOk,
                                        item.status === 'alerta' && styles.historyWarning,
                                        item.status === 'erro' && styles.historyError,
                                    ]}>
                                    {item.status === 'ok' && '✔️ '}
                                    {item.status === 'alerta' && '⚠️ '}
                                    {item.status === 'erro' && '🚨 '}
                                    {item.texto}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>{t("telaMedico.historico.semHistorico")}</Text>
                    )}
                </View>

                {/* SOS */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>🚑 {t("telaMedico.sos.titulo")}</Text>
                    <Text style={styles.infoText}>
                        {t("telaMedico.sos.ultimos7Dias")}: {frequenciaSOS.ultimos7Dias} {t("telaMedico.sos.eventos")}
                    </Text>
                    <Text style={styles.infoText}>
                        {t("telaMedico.sos.ultimos30Dias")}: {frequenciaSOS.ultimos30Dias} {t("telaMedico.sos.eventos")}
                    </Text>
                </View>

                <TouchableOpacity style={styles.primaryButton} onPress={gerarPDF}>
                    <Text style={styles.primaryButtonText}>📄 {t("telaMedico.botoes.gerarRelatorio")}</Text>
                </TouchableOpacity>
            </ScrollView>

            <BarraNavegacaoMedico
                onInicioPress={() => {
                    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#dadde0',
        paddingTop: 40,
    },
    scrollArea: {
        flex: 1,
    },
    content: {
        padding: 16,
        paddingBottom: 32,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E9EAEC',
        padding: 20,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#0A3D7A',
    },
    errorText: {
        fontSize: 16,
        color: '#D62828',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 15,
        color: '#666',
    },
    header: {
        marginBottom: 16,
    },
    perfilContainer: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        marginBottom: 20, 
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
    avatarImage: {
        width: 55,
        height: 55,
        borderRadius: 27.5
    },
    textosPerfil: {
        flex: 1,
        justifyContent: "center",
    },
    doctorName: {
        fontSize: 22, 
        fontWeight: 'bold',
        color: '#004080',
        marginBottom: 4,
    },
    subtextoPerfil: {
        color: "#666",
        fontSize: 15,
        fontWeight: '500'
    },
    selectBox: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    alertCard: {
        backgroundColor: '#FFF7D6',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#004080',
        marginBottom: 12,
    },
    centerBox: {
        alignItems: 'center',
        marginBottom: 14,
    },
    percentText: {
        fontSize: 38,
        fontWeight: 'bold',
    },
    successText: {
        fontSize: 15,
        fontWeight: '600',
        marginTop: 4,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
        flexWrap: 'wrap',
    },
    goodText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#3eed47',
    },
    badText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#fc1919',
        paddingBottom: 5,
    },
    chartBox: {
        minHeight: 160,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        marginTop: 10,
        marginBottom: 12,
        backgroundColor: '#F4F6F8',
        borderRadius: 16,
        padding: 12,
    },
    barWrapper: {
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 6,
    },
    bar: {
        width: 22,
        borderRadius: 8,
    },
    barLabel: {
        fontSize: 11,
        color: '#555',
    },
    alertText: {
        fontSize: 15,
        color: '#7A5A00',
        marginBottom: 8,
        fontWeight: '600',
    },
    historyItem: {
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EFEFEF',
    },
    historyText: {
        fontSize: 15,
        fontWeight: '600',
    },
    historyOk: {
        color: '#3eed47',
    },
    historyWarning: {
        color: '#f5fc19',
    },
    historyError: {
        color: '#fc1919',
    },
    infoText: {
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
        fontWeight: '500',
    },
    primaryButton: {
        backgroundColor: '#004080',
        paddingVertical: 18,
        borderRadius: 999,
        alignItems: 'center',
        marginTop: 4,
        marginBottom: 20,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },

    selectedLabel: {
        fontSize: 16,
        color: "#555",
        marginBottom: 8,
        fontWeight: "bold",
    },

    selectedPatientButton: {
        backgroundColor: "#004080",
        paddingVertical: 10,
        paddingHorizontal: 22,
        borderRadius: 999,
        alignSelf: "flex-start",
    },

    selectedPatientButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "center",
        paddingHorizontal: 24,
    },

    modalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
    },

    modalTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#004080",
        marginBottom: 16,
    },

    patientOption: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F4F6F8",
        borderRadius: 16,
        paddingVertical: 14,
        paddingHorizontal: 14,
        marginBottom: 10,
    },

    patientOptionActive: {
        borderWidth: 1,
        borderColor: "#004080",
        backgroundColor: "#E8EEF7",
    },

    patientOptionText: {
        fontSize: 18,
        color: "#333",
        fontWeight: "600",
    },

    patientOptionTextActive: {
        color: "#004080",
        fontWeight: "bold",
    },

    checkText: {
        fontSize: 20,
        color: "#004080",
        fontWeight: "bold",
    },

    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#dadde0',
        padding: 24,
    },
    emptyMessageText: {
        fontSize: 18,
        color: '#555',
        textAlign: 'center',
        marginBottom: 24,
        fontWeight: '600',
    },
    linkButton: {
        backgroundColor: '#004080',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    linkButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },
    fab: {
        position: "absolute",
        right: 28,
        bottom: 42,
        backgroundColor: "#7B61FF",
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
});