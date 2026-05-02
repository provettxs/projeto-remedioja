import AsyncStorage from '@react-native-async-storage/async-storage';

const USUARIOS_TESTE = [
  {
    email: 'admin@remedioja.com',
    senha: '123456',
    nome: 'Admin Idoso',
    telefone: '(11) 99999-0001',
    tipo: 'IDOSO' as const,
    criado_em: new Date().toISOString(),
    foto_perfil: null,
  },
  {
    email: 'cuidador@remedioja.com',
    senha: '123456',
    nome: 'Admin Cuidador',
    telefone: '(11) 99999-0002',
    tipo: 'CUIDADOR' as const,
    criado_em: new Date().toISOString(),
    foto_perfil: null,
  },
];

const SEED_FLAG = '@seed_usuarios_v1';

export async function seedUsuariosTeste(): Promise<void> {
  try {
    const jaRodou = await AsyncStorage.getItem(SEED_FLAG);
    if (jaRodou) return;

    for (const usuario of USUARIOS_TESTE) {
      const chave = `@user_${usuario.email.toLowerCase().trim()}`;
      const existente = await AsyncStorage.getItem(chave);
      if (!existente) {
        await AsyncStorage.setItem(chave, JSON.stringify(usuario));
      }
    }

    await AsyncStorage.setItem(SEED_FLAG, 'true');
    console.log('[Seed] Usuários de teste criados com sucesso.');
  } catch (e) {
    console.warn('[Seed] Erro ao criar usuários de teste:', e);
  }
}
