import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PlanoService } from "../src/RemedioJa/database/plano_db";

export default function TelaPlanos() {
    const router = useRouter();

    const efetivarAssinatura = async (nomeDoPlano: string) => {
        try {
            const jsonValue = await AsyncStorage.getItem("@usuario_logado");
            const usuarioLogado = jsonValue != null ? JSON.parse(jsonValue) : null;

            if (usuarioLogado && usuarioLogado.id) {
                // 1. Salva no Banco de Dados
                await PlanoService.salvarPlano(usuarioLogado.id, nomeDoPlano);

                // 2. ATUALIZA O CRACHÁ (AsyncStorage) para a tela de Configurações ver
                const usuarioAtualizado = { ...usuarioLogado, plano: nomeDoPlano };
                await AsyncStorage.setItem("@usuario_logado", JSON.stringify(usuarioAtualizado));

                router.back();
            } else {
                Alert.alert("Erro", "Usuário não identificado.");
            }
        } catch (error) {
            Alert.alert("Erro", "Não foi possível salvar seu plano.");
            console.error(error);
        }
    };

    const efetivarCancelamento = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem("@usuario_logado");
            const usuarioLogado = jsonValue != null ? JSON.parse(jsonValue) : null;

            if (usuarioLogado && usuarioLogado.id) {
                // 1. Cancela no Banco
                await PlanoService.cancelarPlano(usuarioLogado.id);

                // 2. ATUALIZA O CRACHÁ para "Gratuito"
                const usuarioAtualizado = { ...usuarioLogado, plano: "Gratuito" };
                await AsyncStorage.setItem("@usuario_logado", JSON.stringify(usuarioAtualizado));

                Alert.alert("Sucesso", "Assinatura cancelada com sucesso!", [
                    { text: "OK", onPress: () => router.back() }
                ]);
            }
        } catch (error) {
            Alert.alert("Erro", "Não foi possível processar o cancelamento.");
        }
    };

    // 3. Função Inteligente disparada ao clicar nos botões
    const selecionarPlano = (nomeDoPlano: string) => {
        if (nomeDoPlano === "Gratuito") {
            Alert.alert(
                "Cancelar Assinatura",
                "Deseja usar o plano Gratuito? Se você tiver uma assinatura ativa, ela será cancelada.",
                [
                    { text: "Voltar", style: "cancel" },
                    { text: "Sim, Cancelar", onPress: efetivarCancelamento, style: "destructive" },
                ]
            );
        } else {
            
            Alert.alert(
                "Confirmar plano",
                `Deseja confirmar a assinatura do plano ${nomeDoPlano}?`,
                [
                    { text: "Cancelar", style: "cancel" },
                    { text: "Confirmar", onPress: () => efetivarAssinatura(nomeDoPlano) },
                ]
            );
        }
    };

    const planos = [
        {
            nome: "Gratuito",
            preco: "R$ 0,00",
            descricao: "Ideal para uso básico do aplicativo.",
            beneficios: [
                "Cadastro de medicamentos",
                "Lembretes simples",
                "Histórico básico",
            ],
            destaque: false,
        },
        {
            nome: "Base",
            preco: "R$ 9,90/mês",
            descricao: "Mais controle para o dia a dia.",
            beneficios: [
                "Tudo do plano gratuito",
                "Mais lembretes ativos",
                "Notificações personalizadas",
                "Suporte básico",
            ],
            destaque: false,
        },
        {
            nome: "Premium",
            preco: "R$ 19,90/mês",
            descricao: "Para quem precisa de acompanhamento completo.",
            beneficios: [
                "Tudo do plano Base",
                "Relatórios de adesão",
                "Vínculo com médico/cuidador",
                "Gráficos de uso dos medicamentos",
            ],
            destaque: true,
        },
        {
            nome: "Extra Premium",
            preco: "R$ 29,90/mês",
            descricao: "Plano completo com recursos avançados.",
            beneficios: [
                "Tudo do plano Premium",
                "Mais de um cuidador vinculado",
                "Alertas inteligentes",
                "Backup em nuvem",
                "Prioridade no suporte",
            ],
            destaque: false,
        },
    ];

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.titulo}>Escolha seu plano</Text>
            <Text style={styles.subtitulo}>
                Selecione o plano ideal para organizar seus medicamentos.
            </Text>

            {planos.map((plano, index) => (
                <View
                    key={index}
                    style={[
                        styles.card,
                        plano.destaque && styles.cardDestaque,
                    ]}
                >
                    {plano.destaque && (
                        <Text style={styles.selo}>Mais recomendado</Text>
                    )}

                    <Text style={styles.nomePlano}>{plano.nome}</Text>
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
                        style={[
                            styles.botao,
                            plano.destaque && styles.botaoDestaque,
                        ]}
                        onPress={() => selecionarPlano(plano.nome)}
                    >
                        <Text style={styles.textoBotao}>
                            {plano.nome === "Gratuito" ? "Usar grátis" : "Assinar plano"}
                        </Text>
                    </TouchableOpacity>


                </View>
            ))}

           
            <TouchableOpacity
                style={styles.btnCancelar}
                onPress={() => selecionarPlano("Gratuito")}
            >
                <Ionicons name="close-circle-outline" size={20} color="#FFFFFF" />
                <Text style={styles.txtCancelar}>CANCELAR MINHA ASSINATURA</Text>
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        marginBottom: 50,
        padding: 15,
        borderWidth: 1,
        borderColor: '#FF3B30',
        borderRadius: 12,
        backgroundColor: '#FF3B30'
    },
    txtCancelar: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14,
        marginLeft: 8,
    },
});