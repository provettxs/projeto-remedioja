import { Platform } from "react-native";

let db: any | null = null;

function isWebPlatform() {
  return Platform.OS === "web";
}

export async function getDatabase(): Promise<any> {
  if (isWebPlatform()) {
    throw new Error("SQLite não está disponível na web. Use o app no celular.");
  }

  if (db) return db;

  const SQLite = await import("expo-sqlite");
  db = await SQLite.openDatabaseAsync("remedioja_v6.db");

  try {
    await db.execAsync("ALTER TABLE usuario ADD COLUMN id_remoto TEXT UNIQUE");
    console.log(
      "[Migration] Coluna 'id_remoto' adicionada com sucesso à tabela usuario.",
    );
  } catch (err) {
    console.log(
      "[Migration] Coluna 'id_remoto' já existe ou não pôde ser adicionada.",
    );
  }

  try {
    await db.execAsync(
      "ALTER TABLE agendamento ADD COLUMN tomado INTEGER NOT NULL DEFAULT 0 CHECK(tomado IN (0, 1))",
    );
    console.log(
      "[Migration] Coluna 'tomado' adicionada com sucesso à tabela agendamento.",
    );
  } catch (err) {
    // Se a coluna já existir, o SQLite joga um erro. Nós ignoramos ele com segurança.
    console.log(
      "[Migration] Coluna 'tomado' já existe ou não pôde ser adicionada.",
    );
  }

  // Cada statement em sua própria chamada para evitar NullPointerException no Android
  await db.execAsync("PRAGMA foreign_keys = ON");

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS usuario (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    id_remoto   TEXT    UNIQUE,
    nome        TEXT    NOT NULL,
    telefone    TEXT    NOT NULL,
    foto_perfil TEXT,
    tipo        TEXT    NOT NULL CHECK(tipo IN ('IDOSO', 'CUIDADOR', 'MEDICO')),
    email       TEXT    UNIQUE NOT NULL,
    senha       TEXT    NOT NULL,
    criado_em   TEXT    NOT NULL DEFAULT (datetime('now'))
  )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS idoso (
      id       INTEGER PRIMARY KEY,
      qr_code  TEXT    NOT NULL UNIQUE,
      FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
     )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS cuidador (
      id            INTEGER PRIMARY KEY,
      tipo_cuidador TEXT    NOT NULL CHECK(tipo_cuidador IN ('FAMILIAR', 'PROFISSIONAL')),
      FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS medico (
    id           INTEGER PRIMARY KEY,
    especialidade TEXT,
    crm          TEXT,
    FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
  )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS vinculo_cuidador (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      idoso_id    INTEGER NOT NULL,
      cuidador_id INTEGER NOT NULL,
      status      TEXT    NOT NULL DEFAULT 'PENDENTE'
                          CHECK(status IN ('PENDENTE', 'ATIVO', 'INATIVO')),
      criado_em   TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (idoso_id)    REFERENCES idoso(id)    ON DELETE CASCADE,
      FOREIGN KEY (cuidador_id) REFERENCES cuidador(id) ON DELETE CASCADE,
      UNIQUE(idoso_id, cuidador_id)
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS medicamento (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      idoso_id           INTEGER NOT NULL,
      nome               TEXT    NOT NULL,
      dosagem            TEXT,
      duracao_dias       INTEGER,
      frequencia_horas   INTEGER,
      unidade            TEXT    NOT NULL DEFAULT 'UN',
      quantidade_estoque INTEGER DEFAULT 0,
      quantidade_alerta  INTEGER DEFAULT 3,
      foto               TEXT,
      observacoes        TEXT,
      tomado             INTEGER NOT NULL DEFAULT 0 CHECK(tomado IN (0, 1)),
      data_termino       TEXT,
      criado_em          TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (idoso_id) REFERENCES idoso(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS agendamento (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      medicamento_id INTEGER NOT NULL,
      horario        TEXT    NOT NULL,
      dias_semana    TEXT    NOT NULL,
      ativo          INTEGER NOT NULL DEFAULT 1 CHECK(ativo IN (0, 1)),
      tomado         INTEGER NOT NULL DEFAULT 0 CHECK(tomado IN (0, 1)),
      criado_em      TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (medicamento_id) REFERENCES medicamento(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS registro_ingestao (
      id                    INTEGER PRIMARY KEY AUTOINCREMENT,
      agendamento_id        INTEGER NOT NULL,
      registrado_por        INTEGER NOT NULL,
      data_hora_prevista    TEXT    NOT NULL,
      data_hora_confirmacao TEXT,
      status                TEXT    NOT NULL DEFAULT 'PENDENTE'
                                    CHECK(status IN ('PENDENTE', 'TOMADO', 'PULADO', 'ADIADO')),
      observacao            TEXT,
      FOREIGN KEY (agendamento_id) REFERENCES agendamento(id) ON DELETE CASCADE,
      FOREIGN KEY (registrado_por) REFERENCES usuario(id)
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS notificacao (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      tipo       TEXT    NOT NULL CHECK(tipo IN ('ALERTA_DOSE', 'DOSE_PERDIDA', 'ESTOQUE_BAIXO', 'SOS')),
      mensagem   TEXT    NOT NULL,
      lida       INTEGER NOT NULL DEFAULT 0 CHECK(lida IN (0, 1)),
      criado_em  TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS evento_sos (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      idoso_id  INTEGER NOT NULL,
      latitude  REAL    NOT NULL,
      longitude REAL    NOT NULL,
      data_hora TEXT    NOT NULL DEFAULT (datetime('now')),
      resolvido INTEGER NOT NULL DEFAULT 0 CHECK(resolvido IN (0, 1)),
      FOREIGN KEY (idoso_id) REFERENCES idoso(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS plano_assinatura (
      usuario_id INTEGER PRIMARY KEY,
      nome_plano TEXT NOT NULL DEFAULT 'Gratuito',
      FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
    )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS farmacia (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        nome          TEXT    NOT NULL,
        endereco      TEXT    NOT NULL,
        telefone      TEXT    NOT NULL DEFAULT '',
        horario       TEXT    NOT NULL DEFAULT '',
        latitude      REAL,
        longitude     REAL,
        parceira      INTEGER NOT NULL DEFAULT 0 CHECK(parceira IN (0, 1)),
        desconto      TEXT,
        especialidade TEXT,
        favorita      INTEGER NOT NULL DEFAULT 0 CHECK(favorita IN (0, 1)),
        criado_em     TEXT    NOT NULL DEFAULT (datetime('now'))
      )`,
  );

  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS email_verificacao (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT NOT NULL,
    codigo      TEXT NOT NULL,
    expiracao   TEXT NOT NULL,
    usado       INTEGER NOT NULL DEFAULT 0 CHECK(usado IN (0,1)),
    criado_em   TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  );

  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_notificacao_usuario ON notificacao(usuario_id, lida)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_medicamento_idoso   ON medicamento(idoso_id)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_agendamento_med     ON agendamento(medicamento_id)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_registro_agend      ON registro_ingestao(agendamento_id)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_registro_prevista   ON registro_ingestao(data_hora_prevista)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_vinculo_idoso       ON vinculo_cuidador(idoso_id)",
  );
  await db.execAsync(
    "CREATE INDEX IF NOT EXISTS idx_vinculo_cuidador    ON vinculo_cuidador(cuidador_id)",
  );

  return db;
}
