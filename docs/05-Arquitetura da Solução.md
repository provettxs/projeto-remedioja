# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

O **RemédioJá** é uma aplicação móvel desenvolvida em **React Native (Expo)** com armazenamento híbrido: banco de dados **SQLite** local (via `expo-sqlite`) para funcionamento offline e um servidor **JSON Server** para sincronização em nuvem e armazenamento de traduções (PT, EN, ES). A internacionalização é gerenciada pelo **i18next** com detecção automática do idioma do dispositivo via `expo-localization`. A arquitetura segue o padrão de camadas, separando Apresentação, Negócios e Dados.

```mermaid
graph TD
    subgraph Usuarios["Usuários"]
        A[Idoso]
        B[Cuidador e Familiar]
    end

    subgraph App["Aplicativo RemédioJá - React Native / Expo"]
        C[Camada de Apresentação\nScreens e Components]
        D[Camada de Negócios\nServices e Hooks]
        E[Camada de Dados\nRepositórios]
    end

    subgraph Externos["Serviços Externos"]
        F[(SQLite Local\nexpo-sqlite)]
        G[(JSON Server\nAPI REST + Traduções)]
        H[Expo Notifications\nAlarmes]
        I[OCR API\nReceitas]
        J[expo-location\nGPS e SOS]
        K[expo-localization\ni18next\nIdiomas]
    end

    A -->|Interage| C
    B -->|Monitora| C
    C --> D
    D --> E
    E --> F
    E -->|Sincroniza| G
    D --> H
    D --> I
    D --> J
    D --> K
```

---

## Diagrama de Classes

O diagrama abaixo representa a estrutura orientada a objetos do **RemédioJá**, com as classes, atributos, métodos e relacionamentos.

```mermaid
classDiagram
    class Usuario {
        -id: number
        -nome: string
        -telefone: string
        -fotoPerfil: string
        -tipo: string
        -criadoEm: Date
        +cadastrar() void
        +atualizar() void
        +deletar() void
    }

    class Idoso {
        -qrCode: string
        +gerarQRCode() string
        +getMedicamentos() Medicamento[]
        +getHistoricoIngestao() RegistroIngestao[]
    }

    class Cuidador {
        -email: string
        -tipoCuidador: string
        +vincularIdoso(idoso Idoso) void
        +getIdososVinculados() Idoso[]
        +receberNotificacao(notif Notificacao) void
    }

    class VinculoCuidador {
        -id: number
        -status: string
        -criadoEm: Date
    }

    class Medicamento {
        -id: number
        -nome: string
        -dosagem: string
        -unidade: string
        -quantidadeEstoque: number
        -quantidadeAlerta: number
        -foto: string
        -criadoEm: Date
        +cadastrar() void
        +atualizar() void
        +deletar() void
        +verificarEstoqueBaixo() boolean
    }

    class Agendamento {
        -id: number
        -horario: string
        -diasSemana: string
        -ativo: boolean
        -criadoEm: Date
        +ativar() void
        +desativar() void
        +dispararAlarme() void
    }

    class RegistroIngestao {
        -id: number
        -dataHoraPrevista: Date
        -dataHoraConfirmacao: Date
        -status: string
        -observacao: string
        +confirmar() void
        +pular() void
        +adiar() void
    }

    class Notificacao {
        -id: number
        -tipo: string
        -mensagem: string
        -lida: boolean
        -criadoEm: Date
        +marcarComoLida() void
    }

    class EventoSOS {
        -id: number
        -latitude: number
        -longitude: number
        -dataHora: Date
        -resolvido: boolean
        +disparar() void
        +resolver() void
    }

    Usuario <|-- Idoso : herança
    Usuario <|-- Cuidador : herança
    Idoso "1" --> "0..*" Medicamento : possui
    Idoso "1" --> "0..*" EventoSOS : dispara
    Idoso "1..*" -- "1..*" Cuidador : vinculo
    VinculoCuidador ..> Idoso
    VinculoCuidador ..> Cuidador
    Medicamento "1" --> "1..*" Agendamento : tem
    Agendamento "1" --> "0..*" RegistroIngestao : gera
    Usuario "1" --> "0..*" Notificacao : recebe
    Usuario "1" --> "0..*" RegistroIngestao : registra
```

---

## Modelo ER

O Modelo ER representa as entidades do **RemédioJá** e seus relacionamentos, servindo como base para o banco de dados relacional.

```mermaid
erDiagram
    USUARIO {
        int id PK
        string nome
        string telefone
        string foto_perfil
        string tipo
        string email
        datetime criado_em
    }
    IDOSO {
        int id PK
        string qr_code
    }
    CUIDADOR {
        int id PK
        string tipo_cuidador
    }
    VINCULO_CUIDADOR {
        int id PK
        int idoso_id FK
        int cuidador_id FK
        string status
        datetime criado_em
    }
    MEDICAMENTO {
        int id PK
        int idoso_id FK
        string nome
        string dosagem
        string unidade
        int quantidade_estoque
        int quantidade_alerta
        string foto
        datetime criado_em
    }
    AGENDAMENTO {
        int id PK
        int medicamento_id FK
        string horario
        string dias_semana
        boolean ativo
        datetime criado_em
    }
    REGISTRO_INGESTAO {
        int id PK
        int agendamento_id FK
        int registrado_por FK
        datetime data_hora_prevista
        datetime data_hora_confirmacao
        string status
        string observacao
    }
    NOTIFICACAO {
        int id PK
        int usuario_id FK
        string tipo
        string mensagem
        boolean lida
        datetime criado_em
    }
    EVENTO_SOS {
        int id PK
        int idoso_id FK
        decimal latitude
        decimal longitude
        datetime data_hora
        boolean resolvido
    }

    USUARIO ||--o| IDOSO : e_um
    USUARIO ||--o| CUIDADOR : e_um
    IDOSO ||--o{ VINCULO_CUIDADOR : tem
    CUIDADOR ||--o{ VINCULO_CUIDADOR : tem
    IDOSO ||--o{ MEDICAMENTO : possui
    MEDICAMENTO ||--|{ AGENDAMENTO : tem
    AGENDAMENTO ||--o{ REGISTRO_INGESTAO : gera
    USUARIO ||--o{ NOTIFICACAO : recebe
    USUARIO ||--o{ REGISTRO_INGESTAO : registra
    IDOSO ||--o{ EVENTO_SOS : dispara
```

---

## Esquema Relacional

O Esquema Relacional descreve as tabelas do banco de dados com suas colunas, tipos, restrições e relacionamentos.

> **Legenda:** PK = Chave Primária | FK = Chave Estrangeira | NN = NOT NULL | UN = UNIQUE

### USUARIO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do usuário |
| nome | TEXT | NN | Nome completo |
| telefone | TEXT | NN | Telefone com DDD |
| foto_perfil | TEXT | | Caminho da foto |
| tipo | TEXT | NN | IDOSO ou CUIDADOR |
| email | TEXT | | E-mail (obrigatório para cuidador) |
| criado_em | DATETIME | NN | Data de cadastro |

### IDOSO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK, FK -> USUARIO | Mesmo id do usuário |
| qr_code | TEXT | NN, UN | Código QR para vinculação |

### CUIDADOR

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK, FK -> USUARIO | Mesmo id do usuário |
| tipo_cuidador | TEXT | NN | FAMILIAR ou PROFISSIONAL |

### VINCULO_CUIDADOR

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do vínculo |
| idoso_id | INTEGER | NN, FK -> IDOSO | Idoso vinculado |
| cuidador_id | INTEGER | NN, FK -> CUIDADOR | Cuidador vinculado |
| status | TEXT | NN | PENDENTE, ATIVO ou INATIVO |
| criado_em | DATETIME | NN | Data do vínculo |

### MEDICAMENTO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do medicamento |
| idoso_id | INTEGER | NN, FK -> IDOSO | Idoso dono do medicamento |
| nome | TEXT | NN | Nome do medicamento |
| dosagem | TEXT | NN | Dosagem (ex: 50mg) |
| unidade | TEXT | NN | Unidade (comprimido, ml, gotas) |
| quantidade_estoque | INTEGER | | Quantidade em estoque |
| quantidade_alerta | INTEGER | | Qtd mínima para alerta (default: 3) |
| foto | TEXT | | Foto do medicamento |
| criado_em | DATETIME | NN | Data de cadastro |

### AGENDAMENTO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do agendamento |
| medicamento_id | INTEGER | NN, FK -> MEDICAMENTO | Medicamento agendado |
| horario | TEXT | NN | Horário do alarme (ex: 08:00) |
| dias_semana | TEXT | NN | Dias em JSON (ex: ["SEG","QUA","SEX"]) |
| ativo | INTEGER | NN | 1 = ativo, 0 = inativo |
| criado_em | DATETIME | NN | Data de criação |

### REGISTRO_INGESTAO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do registro |
| agendamento_id | INTEGER | NN, FK -> AGENDAMENTO | Agendamento relacionado |
| registrado_por | INTEGER | NN, FK -> USUARIO | Quem registrou (idoso ou cuidador) |
| data_hora_prevista | DATETIME | NN | Quando deveria tomar |
| data_hora_confirmacao | DATETIME | | Quando confirmou (null se pendente) |
| status | TEXT | NN | PENDENTE, TOMADO, PULADO ou ADIADO |
| observacao | TEXT | | Observações (ex: vômito, reação) |

### NOTIFICACAO

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador da notificação |
| usuario_id | INTEGER | NN, FK -> USUARIO | Destinatário |
| tipo | TEXT | NN | ALERTA_DOSE, DOSE_PERDIDA, ESTOQUE_BAIXO ou SOS |
| mensagem | TEXT | NN | Texto da notificação |
| lida | INTEGER | NN | 0 = não lida, 1 = lida |
| criado_em | DATETIME | NN | Data de envio |

### EVENTO_SOS

| Coluna | Tipo | Restrições | Descrição |
|--------|------|-----------|-----------|
| id | INTEGER | PK | Identificador do evento |
| idoso_id | INTEGER | NN, FK -> IDOSO | Idoso que disparou |
| latitude | REAL | NN | Latitude GPS |
| longitude | REAL | NN | Longitude GPS |
| data_hora | DATETIME | NN | Momento do disparo |
| resolvido | INTEGER | NN | 0 = aberto, 1 = resolvido |

---

## Modelo Físico

Os scripts de criação das tabelas estão disponíveis no arquivo [`src/RemedioJa/database/database.ts`](../src/RemedioJa/database/database.ts).

---

## Tecnologias Utilizadas

| Categoria | Tecnologia | Finalidade |
|-----------|-----------|------------|
| **Linguagem** | TypeScript | Desenvolvimento tipado do app |
| **Framework Mobile** | React Native + Expo SDK 54 | Base da aplicação mobile iOS e Android |
| **Navegação** | Expo Router (file-based) | Roteamento entre telas |
| **Banco Local** | SQLite via expo-sqlite | Persistência offline dos dados |
| **Banco Remoto** | JSON Server | API REST para sincronização em nuvem e traduções |
| **Internacionalização** | i18next + react-i18next | Gerenciamento de múltiplos idiomas (PT, EN, ES) |
| **Detecção de Idioma** | expo-localization | Detecta o idioma configurado no dispositivo |
| **Notificações** | Expo Notifications | Alarmes de horário e alertas de dose perdida |
| **OCR** | Google Vision API | Leitura automática de receitas médicas |
| **Localização** | expo-location | GPS para o botão SOS |
| **QR Code** | expo-camera | Vinculação idoso e cuidador |
| **IDE** | Visual Studio Community 2026 | Desenvolvimento do app |
| **Controle de Versão** | Git + GitHub | Versionamento e colaboração |
| **Deploy** | Expo Application Services (EAS) | Build e publicação nas lojas |

Fluxo de interação do usuário com o sistema:

```mermaid
sequenceDiagram
    actor Idoso
    participant App as RemédioJá
    participant DB as SQLite Local
    participant Cloud as JSON Server
    participant Notif as Expo Notifications

    Idoso->>App: Cadastra medicamento
    App->>DB: Salva medicamento e agendamento
    DB-->>App: Confirmação
    App->>Cloud: Sincroniza dados
    App->>Notif: Agenda alarme
    Notif->>Idoso: Dispara alarme
    Idoso->>App: Clica em Tomei
    App->>DB: Registra ingestão TOMADO
    App->>Cloud: Sincroniza registro
    App-->>Idoso: Confirmação visual
```

---

## Hospedagem

A plataforma **RemédioJá** é distribuída como aplicativo móvel nativo utilizando o **Expo Application Services (EAS)**:

- **Android:** publicação na Google Play Store via EAS Build + EAS Submit.
- **iOS:** publicação na Apple App Store via EAS Build + EAS Submit.
- **API REST (JSON Server):** hospedada em nuvem utilizando **Railway** ou **Render**, com endpoint acessível ao app via HTTPS.
- **Ambiente de testes:** Expo Go + EAS Preview para distribuição interna à equipe.

> **Links Úteis:**
> - [Expo Application Services (EAS)](https://expo.dev/eas)
> - [Railway - Deploy em Nuvem](https://railway.app/)
> - [Render - Hospedagem Gratuita](https://render.com/)

---

## Qualidade de Software

Com base na norma **ISO/IEC 25010**, a equipe selecionou as seguintes subcaracterísticas para nortear o desenvolvimento do **RemédioJá**:

| Característica | Subcaracterística | Justificativa | Métrica |
|---------------|------------------|--------------|---------|
| **Usabilidade** | Apreensibilidade | Idosos com baixa destreza tecnológica precisam aprender o app com facilidade | Taxa de conclusão de tarefas em teste com usuários maior ou igual a 80% na 1ª tentativa |
| **Usabilidade** | Acessibilidade | Interface com alto contraste e fontes grandes para usuários com limitações visuais | Fontes maior ou igual a 18sp, contraste maior ou igual a 4.5:1 conforme WCAG AA |
| **Confiabilidade** | Disponibilidade | O alarme de medicamento não pode falhar, mesmo sem internet | Alarmes disparados corretamente em 99% dos casos em modo offline |
| **Confiabilidade** | Tolerância a falhas | App deve funcionar normalmente sem conectividade | 100% das funcionalidades críticas operacionais sem internet |
| **Segurança** | Confidencialidade | Dados de saúde dos idosos são sensíveis conforme LGPD | Dados transmitidos exclusivamente via HTTPS sem exposição em logs |
| **Manutenibilidade** | Modularidade | Facilitar evolução do app sem quebrar funcionalidades existentes | Cobertura de testes unitários maior ou igual a 70% nos serviços de negócio |
| **Desempenho** | Tempo de resposta | Alarme deve ser exibido em tempo real | Notificação disparada em menos de 1 segundo após o horário agendado |

> **Referências:**
> - [ISO/IEC 25010:2011](https://www.iso.org/standard/35733.html/)
> - [Análise sobre a ISO 9126 - NBR 13596](https://www.tiespecialistas.com.br/analise-sobre-iso-9126-nbr-13596/)
> - [Qualidade de Software - DevMedia](https://www.devmedia.com.br/qualidade-de-software-engenharia-de-software-29/18209/)
