PRAGMA foreign_keys = ON;

-- -------------------------------------------------------------
-- Tabela base de usuários (idosos e cuidadores)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nome        TEXT    NOT NULL,
    telefone    TEXT    NOT NULL,
    foto_perfil TEXT,
    tipo        TEXT    NOT NULL CHECK(tipo IN ('IDOSO', 'CUIDADOR')),
    email       TEXT,
    criado_em   TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- -------------------------------------------------------------
-- Especialização: Idoso
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS idoso (
    id       INTEGER PRIMARY KEY,
    qr_code  TEXT    NOT NULL UNIQUE,
    FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- Especialização: Cuidador / Familiar
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cuidador (
    id              INTEGER PRIMARY KEY,
    tipo_cuidador   TEXT    NOT NULL CHECK(tipo_cuidador IN ('FAMILIAR', 'PROFISSIONAL')),
    FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- Vínculo entre idoso e cuidador (via QR Code)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vinculo_cuidador (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    idoso_id     INTEGER NOT NULL,
    cuidador_id  INTEGER NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'PENDENTE'
                         CHECK(status IN ('PENDENTE', 'ATIVO', 'INATIVO')),
    criado_em    TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (idoso_id)    REFERENCES idoso(id)    ON DELETE CASCADE,
    FOREIGN KEY (cuidador_id) REFERENCES cuidador(id) ON DELETE CASCADE,
    UNIQUE(idoso_id, cuidador_id)
);

-- -------------------------------------------------------------
-- Medicamentos cadastrados pelo idoso ou cuidador
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medicamento (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    idoso_id            INTEGER NOT NULL,
    nome                TEXT    NOT NULL,
    dosagem             TEXT    NOT NULL,
    unidade             TEXT    NOT NULL,
    quantidade_estoque  INTEGER DEFAULT 0,
    quantidade_alerta   INTEGER DEFAULT 3,
    foto                TEXT,
    criado_em           TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (idoso_id) REFERENCES idoso(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- Agendamento de horários para cada medicamento
-- dias_semana: JSON ex. ["DOM","SEG","TER","QUA","QUI","SEX","SAB"]
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS agendamento (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    medicamento_id  INTEGER NOT NULL,
    horario         TEXT    NOT NULL,
    dias_semana     TEXT    NOT NULL,
    ativo           INTEGER NOT NULL DEFAULT 1 CHECK(ativo IN (0, 1)),
    criado_em       TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (medicamento_id) REFERENCES medicamento(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- Registro de cada ingestão (confirmada, pulada ou adiada)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registro_ingestao (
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
);

-- -------------------------------------------------------------
-- Notificações enviadas ao usuário (idoso ou cuidador)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notificacao (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    tipo       TEXT    NOT NULL CHECK(tipo IN ('ALERTA_DOSE', 'DOSE_PERDIDA', 'ESTOQUE_BAIXO', 'SOS')),
    mensagem   TEXT    NOT NULL,
    lida       INTEGER NOT NULL DEFAULT 0 CHECK(lida IN (0, 1)),
    criado_em  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- Eventos SOS disparados pelo idoso
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS evento_sos (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    idoso_id  INTEGER NOT NULL,
    latitude  REAL    NOT NULL,
    longitude REAL    NOT NULL,
    data_hora TEXT    NOT NULL DEFAULT (datetime('now')),
    resolvido INTEGER NOT NULL DEFAULT 0 CHECK(resolvido IN (0, 1)),
    FOREIGN KEY (idoso_id) REFERENCES idoso(id) ON DELETE CASCADE
);

-- =============================================================
-- Índices para melhoria de desempenho
-- =============================================================
CREATE INDEX IF NOT EXISTS idx_medicamento_idoso   ON medicamento(idoso_id);
CREATE INDEX IF NOT EXISTS idx_agendamento_med     ON agendamento(medicamento_id);
CREATE INDEX IF NOT EXISTS idx_registro_agend      ON registro_ingestao(agendamento_id);
CREATE INDEX IF NOT EXISTS idx_registro_prevista   ON registro_ingestao(data_hora_prevista);
CREATE INDEX IF NOT EXISTS idx_notificacao_usuario ON notificacao(usuario_id, lida);
CREATE INDEX IF NOT EXISTS idx_vinculo_idoso       ON vinculo_cuidador(idoso_id);
CREATE INDEX IF NOT EXISTS idx_vinculo_cuidador    ON vinculo_cuidador(cuidador_id);

