import React, { useState } from 'react';
import { Text, View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';

export default function App() {
    // Estado inicial para o grupo testar a listagem
    const [lembretes, setLembretes] = useState([
        { id: '1', remedio: 'Dipirona', dose: '1 comprimido', hora: '08:00' },
        { id: '2', remedio: 'Insulina', dose: '10 unidades', hora: '22:00' },
    ]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>RemédioJa! </Text>
                <Text style={styles.subtitle}>Próximas doses do dia</Text>
            </View>

            <FlatList
                data={lembretes}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View>
                            <Text style={styles.nomeRemedio}>{item.remedio}</Text>
                            <Text style={styles.detalheRemedio}>{item.dose}</Text>
                        </View>
                        <Text style={styles.horario}>{item.hora}</Text>
                    </View>
                )}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => alert('Abrir tela de cadastro de remédio')}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    header: { padding: 30, backgroundColor: '#007AFF', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
    title: { fontSize: 26, fontWeight: 'bold', color: '#FFF' },
    subtitle: { fontSize: 14, color: '#D1E7FF' },

    card: {
        backgroundColor: '#FFF', padding: 20, marginHorizontal: 20, marginTop: 15,
        borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', elevation: 2
    },

    nomeRemedio: { fontSize: 18, fontWeight: '600', color: '#333' },
    detalheRemedio: { fontSize: 14, color: '#666' },
    horario: { fontSize: 20, fontWeight: 'bold', color: '#007AFF' },

    fab: {
        position: 'absolute', right: 20, bottom: 30, backgroundColor: '#007AFF',
        width: 60, height: 60, borderRadius: 30, justifyContent: 'center',
        alignItems: 'center', elevation: 5
    },

    fabText: { color: '#FFF', fontSize: 30, fontWeight: 'bold' }
});