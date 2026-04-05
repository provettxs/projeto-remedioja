# CRUD de Notificações — RemédioJá

Documentação técnica completa do módulo de notificações implementado com **SQLite** (`expo-sqlite`) em **TypeScript** para o app **RemédioJá**.

---

## Estrutura de Arquivos

```
src/RemedioJa/
├── types/
│   └── Notificacao.ts              ← Tipos e interfaces TypeScript
└── database/
    ├── database.ts                 ← Conexão com o SQLite e criação das tabelas
    └── notificacaoRepository.ts    ← Funções CRUD da tabela notificacao
```

---

## 1. Tipos — `types/Notificacao.ts`

### `TipoNotificacao`

Union type que define os 4 tipos possíveis de notificação:

```typescript
type TipoNotificacao =
  | 'ALERTA_DOSE'    // Hora de tomar o medicamento
  | 'DOSE_PERDIDA'   // O idoso não confirmou a dose no tempo esperado
  | 'ESTOQUE_BAIXO'  // Medicamento prestes a acabar
  | 'SOS';           // Botão de pânico disparado pelo idoso
```

### `Notificacao`

Interface que representa uma linha completa da tabela `notificacao`:

```typescript
interface Notificacao {
  id: number;               // Identificador único (gerado pelo banco)
  usuario_id: number;       // ID do usuário destinatário (idoso ou cuidador)
  tipo: TipoNotificacao;    // Tipo da notificação
  mensagem: string;         // Texto exibido ao usuário
  lida: boolean;            // false = não lida | true = lida
  criado_em: string;        // Data/hora de criação (ISO string)
}
```

> **Observação:** O SQLite não tem tipo `boolean` nativo. No banco os valores são armazenados como `0` (false) e `1` (true). A conversão é feita automaticamente pela função `mapRow()` no repositório.

### `CriarNotificacaoDTO`

Interface usada como parâmetro de entrada para criar uma notificação. Não inclui `id`, `lida` e `criado_em`, pois esses valores são gerados automaticamente pelo banco:

```typescript
interface CriarNotificacaoDTO {
  usuario_id: number;
  tipo: TipoNotificacao;
  mensagem: string;
}
```

---

## 2. Conexão com o Banco — `database/database.ts`

### O que faz

- Abre (ou cria) o arquivo de banco de dados `remedioja.db` no dispositivo usando `expo-sqlite`.
- Usa o padrão **Singleton**: o banco é aberto uma única vez e reutilizado em todas as chamadas seguintes.
- Na primeira abertura, executa os `CREATE TABLE IF NOT EXISTS` para criar **todas** as tabelas do projeto caso ainda não existam.

### Padrão Singleton

```typescript
let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db; // já aberto, reutiliza

  db = await SQLite.openDatabaseAsync('remedioja.db'); // abre pela primeira vez
  await inicializarTabelas(db);
  return db;
}
```

**Por que Singleton?**  
Abrir o banco várias vezes causaria múltiplas conexões simultâneas, travamentos e inconsistências. Com o Singleton, todas as funções do app usam a mesma instância.

### Tabelas criadas

| Tabela | Descrição |
|--------|-----------|
| `usuario` | Base de idosos e cuidadores |
| `idoso` | Especialização de usuario |
| `cuidador` | Especialização de usuario |
| `vinculo_cuidador` | Ligação idoso ↔ cuidador via QR Code |
| `medicamento` | Medicamentos do idoso |
| `agendamento` | Horários de cada medicamento |
| `registro_ingestao` | Histórico de cada dose (tomada, pulada, adiada) |
| `notificacao` | Notificações enviadas aos usuários |
| `evento_sos` | Eventos de pânico disparados pelo idoso |

### Tabela `notificacao` criada pelo database.ts

```sql
CREATE TABLE IF NOT EXISTS notificacao (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  tipo       TEXT    NOT NULL CHECK(tipo IN ('ALERTA_DOSE','DOSE_PERDIDA','ESTOQUE_BAIXO','SOS')),
  mensagem   TEXT    NOT NULL,
  lida       INTEGER NOT NULL DEFAULT 0 CHECK(lida IN (0, 1)),
  criado_em  TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
);
```

#### Detalhes importantes

- `AUTOINCREMENT` — o `id` é gerado automaticamente pelo banco, nunca precisamos informar.
- `CHECK(tipo IN (...))` — o banco rejeita qualquer tipo que não seja um dos 4 permitidos.
- `DEFAULT 0` — toda notificação nasce como **não lida** automaticamente.
- `DEFAULT (datetime('now'))` — a data de criação é preenchida automaticamente pelo banco.
- `ON DELETE CASCADE` — se o usuário for deletado, todas as suas notificações são deletadas junto.

---

## 3. Repositório — `database/notificacaoRepository.ts`

### Conversão boolean ↔ integer

O SQLite não suporta `boolean`. Por isso existe o tipo interno `NotificacaoRow` e a função `mapRow`:

```typescript
// Como o SQLite retorna a linha
type NotificacaoRow = Omit<Notificacao, 'lida'> & { lida: number }; // lida: 0 ou 1

// Converte para a interface correta do TypeScript
function mapRow(row: NotificacaoRow): Notificacao {
  return { ...row, lida: row.lida === 1 }; // 0 → false | 1 → true
}
```

Essa conversão é aplicada em todas as funções de leitura antes de retornar os dados.

---

### CREATE — `criarNotificacao`

```typescript
criarNotificacao(dto: CriarNotificacaoDTO): Promise<number>
```

Insere uma nova notificação e retorna o `id` gerado pelo banco.

**Como funciona:**

```
dto → INSERT INTO notificacao → banco gera id automaticamente → retorna id
```

**SQL executado:**
```sql
INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (?, ?, ?);
```

**Exemplo de uso:**
```typescript
const id = await criarNotificacao({
  usuario_id: 5,
  tipo: 'ALERTA_DOSE',
  mensagem: 'Hora de tomar o Losartana 50mg',
});
// id = 1 (ou qualquer número gerado pelo banco)
```

---

### READ — `buscarPorUsuario`

```typescript
buscarPorUsuario(usuarioId: number): Promise<Notificacao[]>
```

Retorna **todas** as notificações de um usuário, ordenadas da mais recente para a mais antiga.

**SQL executado:**
```sql
SELECT * FROM notificacao WHERE usuario_id = ? ORDER BY criado_em DESC;
```

**Exemplo de uso:**
```typescript
const todas = await buscarPorUsuario(5);
// [{ id: 3, tipo: 'SOS', lida: false, ... }, { id: 1, tipo: 'ALERTA_DOSE', lida: true, ... }]
```

---

### READ — `buscarPorId`

```typescript
buscarPorId(id: number): Promise<Notificacao | null>
```

Retorna **uma** notificação específica pelo `id`, ou `null` se não existir.

**SQL executado:**
```sql
SELECT * FROM notificacao WHERE id = ?;
```

**Exemplo de uso:**
```typescript
const notif = await buscarPorId(3);
if (notif) {
  console.log(notif.mensagem); // 'Estoque de Atenolol baixo'
} else {
  console.log('Notificação não encontrada');
}
```

---

### READ — `buscarNaoLidas`

```typescript
buscarNaoLidas(usuarioId: number): Promise<Notificacao[]>
```

Retorna somente as notificações com `lida = false` de um usuário, da mais recente para a mais antiga. Ideal para exibir o **badge** de notificações no app.

**SQL executado:**
```sql
SELECT * FROM notificacao WHERE usuario_id = ? AND lida = 0 ORDER BY criado_em DESC;
```

**Exemplo de uso:**
```typescript
const naoLidas = await buscarNaoLidas(5);
// Exibe o número no ícone de sino
```

---

### READ — `contarNaoLidas`

```typescript
contarNaoLidas(usuarioId: number): Promise<number>
```

Retorna apenas a **contagem** de notificações não lidas. Mais eficiente que `buscarNaoLidas` quando só precisamos do número (ex: badge no ícone).

**SQL executado:**
```sql
SELECT COUNT(*) AS total FROM notificacao WHERE usuario_id = ? AND lida = 0;
```

**Exemplo de uso:**
```typescript
const quantidade = await contarNaoLidas(5);
// quantidade = 3 → exibe badge "3" no ícone de notificação
```

---

### UPDATE — `marcarComoLida`

```typescript
marcarComoLida(id: number): Promise<boolean>
```

Marca **uma** notificação específica como lida. Retorna `true` se a atualização foi bem-sucedida, `false` se o `id` não existe.

**SQL executado:**
```sql
UPDATE notificacao SET lida = 1 WHERE id = ?;
```

**Exemplo de uso:**
```typescript
// Usuário clicou em uma notificação específica
const sucesso = await marcarComoLida(3);
// sucesso = true
```

---

### UPDATE — `marcarTodasComoLidas`

```typescript
marcarTodasComoLidas(usuarioId: number): Promise<number>
```

Marca **todas** as notificações não lidas de um usuário como lidas de uma vez. Retorna o número de linhas atualizadas. Ideal para o botão "Marcar todas como lidas".

**SQL executado:**
```sql
UPDATE notificacao SET lida = 1 WHERE usuario_id = ? AND lida = 0;
```

**Exemplo de uso:**
```typescript
const atualizadas = await marcarTodasComoLidas(5);
// atualizadas = 3 (havia 3 não lidas)
```

---

### DELETE — `deletarNotificacao`

```typescript
deletarNotificacao(id: number): Promise<boolean>
```

Remove **uma** notificação pelo `id`. Retorna `true` se foi removida, `false` se o `id` não existia.

**SQL executado:**
```sql
DELETE FROM notificacao WHERE id = ?;
```

**Exemplo de uso:**
```typescript
// Usuário deslizou para deletar uma notificação
const removida = await deletarNotificacao(3);
// removida = true
```

---

### DELETE — `limparNotificacoesLidas`

```typescript
limparNotificacoesLidas(usuarioId: number): Promise<number>
```

Remove **todas** as notificações já lidas de um usuário. Retorna o número de linhas removidas. Ideal para um botão "Limpar histórico" ou rotina de limpeza periódica.

**SQL executado:**
```sql
DELETE FROM notificacao WHERE usuario_id = ? AND lida = 1;
```

**Exemplo de uso:**
```typescript
const removidas = await limparNotificacoesLidas(5);
// removidas = 10 (havia 10 notificações lidas)
```

---

## 4. Resumo das Funções

| Função | Operação | Parâmetro | Retorno |
|--------|----------|-----------|---------|
| `criarNotificacao(dto)` | CREATE | `CriarNotificacaoDTO` | `number` (id gerado) |
| `buscarPorUsuario(usuarioId)` | READ | `number` | `Notificacao[]` |
| `buscarPorId(id)` | READ | `number` | `Notificacao \| null` |
| `buscarNaoLidas(usuarioId)` | READ | `number` | `Notificacao[]` |
| `contarNaoLidas(usuarioId)` | READ | `number` | `number` |
| `marcarComoLida(id)` | UPDATE | `number` | `boolean` |
| `marcarTodasComoLidas(usuarioId)` | UPDATE | `number` | `number` (qtd atualizada) |
| `deletarNotificacao(id)` | DELETE | `number` | `boolean` |
| `limparNotificacoesLidas(usuarioId)` | DELETE | `number` | `number` (qtd removida) |

---

## 5. Exemplo Completo de Uso em um Componente

```typescript
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button } from 'react-native';
import * as NotificacaoRepo from '../database/notificacaoRepository';
import { Notificacao } from '../types/Notificacao';

export default function TelaNotificacoes() {
  const usuarioId = 1; // ID do usuário logado
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [badge, setBadge] = useState(0);

  async function carregar() {
    const lista = await NotificacaoRepo.buscarPorUsuario(usuarioId);
    const qtd   = await NotificacaoRepo.contarNaoLidas(usuarioId);
    setNotificacoes(lista);
    setBadge(qtd);
  }

  async function aoClicarNotificacao(id: number) {
    await NotificacaoRepo.marcarComoLida(id);
    carregar(); // atualiza a lista
  }

  async function limparTodas() {
    await NotificacaoRepo.marcarTodasComoLidas(usuarioId);
    carregar();
  }

  useEffect(() => { carregar(); }, []);

  return (
    <View>
      <Text>Notificações ({badge} não lidas)</Text>
      <Button title="Marcar todas como lidas" onPress={limparTodas} />
      <FlatList
        data={notificacoes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text
            style={{ fontWeight: item.lida ? 'normal' : 'bold' }}
            onPress={() => aoClicarNotificacao(item.id)}
          >
            [{item.tipo}] {item.mensagem}
          </Text>
        )}
      />
    </View>
  );
}
```

---

## 6. Dependência Instalada

```json
"expo-sqlite": "~15.1.0"
```

Instalada com:
```sh
npm install expo-sqlite@~15.1.0
```

Compatible com **Expo SDK 54** (`"expo": "~54.0.33"`).
