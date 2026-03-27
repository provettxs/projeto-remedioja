# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

O **RemédioJá** é uma aplicação móvel desenvolvida em **React Native (Expo)** com armazenamento híbrido: banco de dados **SQLite** local (via `expo-sqlite`) para funcionamento offline e um servidor **JSON Server** para sincronização em nuvem. A arquitetura segue o padrão de camadas, separando Apresentação, Negócios e Dados.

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
        G[(JSON Server\nAPI REST)]
        H[Expo Notifications\nAlarmes]
        I[OCR API\nReceitas]
        J[expo-location\nGPS e SOS]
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
## Tecnologias Utilizadas

Descreva aqui qual(is) tecnologias você vai usar para resolver o seu problema, ou seja, implementar a sua solução. Liste todas as tecnologias envolvidas, linguagens a serem utilizadas, serviços web, frameworks, bibliotecas, IDEs de desenvolvimento, e ferramentas.

Apresente também uma figura explicando como as tecnologias estão relacionadas ou como uma interação do usuário com o sistema vai ser conduzida, por onde ela passa até retornar uma resposta ao usuário.

## Hospedagem

Explique como a hospedagem e o lançamento da plataforma foi feita.

> **Links Úteis**:
>
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting Started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando Seu Site No Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)

## Qualidade de Software

Conceituar qualidade de fato é uma tarefa complexa, mas ela pode ser vista como um método gerencial que através de procedimentos disseminados por toda a organização, busca garantir um produto final que satisfaça às expectativas dos stakeholders.

No contexto de desenvolvimento de software, qualidade pode ser entendida como um conjunto de características a serem satisfeitas, de modo que o produto de software atenda às necessidades de seus usuários. Entretanto, tal nível de satisfação nem sempre é alcançado de forma espontânea, devendo ser continuamente construído. Assim, a qualidade do produto depende fortemente do seu respectivo processo de desenvolvimento.

A norma internacional ISO/IEC 25010, que é uma atualização da ISO/IEC 9126, define oito características e 30 subcaracterísticas de qualidade para produtos de software.
Com base nessas características e nas respectivas sub-características, identifique as sub-características que sua equipe utilizará como base para nortear o desenvolvimento do projeto de software considerando-se alguns aspectos simples de qualidade. Justifique as subcaracterísticas escolhidas pelo time e elenque as métricas que permitirão a equipe avaliar os objetos de interesse.

> **Links Úteis**:
>
> - [ISO/IEC 25010:2011 - Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models](https://www.iso.org/standard/35733.html/)
> - [Análise sobre a ISO 9126 – NBR 13596](https://www.tiespecialistas.com.br/analise-sobre-iso-9126-nbr-13596/)
> - [Qualidade de Software - Engenharia de Software 29](https://www.devmedia.com.br/qualidade-de-software-engenharia-de-software-29/18209/)
