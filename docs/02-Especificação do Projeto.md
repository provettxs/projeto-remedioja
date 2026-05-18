# Especificações do Projeto

Esta seção detalha a estrutura técnica e funcional do **RemédioJá**, um assistente móvel desenvolvido em React Native para otimizar a adesão de medicamentos de idosos, em conformidade com a **ODS 3 (Saúde e Bem-Estar)**. A definição do problema parte da dificuldade de autogerenciamento de polifarmácia na terceira idade e da ansiedade de cuidadores, propondo como solução uma interface intuitiva com monitoramento remoto e alertas persistentes. Para fundamentar esta especificação, utilizamos o mapeamento de **Personas** e a técnica de **Histórias de Usuários** para garantir que o desenvolvimento seja centrado no usuário, além de elencar **Requisitos Funcionais (RF), Não Funcionais (RNF)** e as **Restrições** que orientam o uso de **SQLite, JSONServer** e APIs externas. Toda a organização do backlog e a priorização das entregas seguem a metodologia ágil **Scrum**, assegurando a rastreabilidade entre as necessidades dos stakeholders e a implementação técnica da equipe.

<sub><em>Referências: REACT NATIVE; SCRUM GUIDE (2020); SQLITE; JSON SERVER.</em></sub>

## Personas

**1. Dona Marlene (Usuária Final)**

<img src="img/donamarlene.jpeg" width="150" height="150" alt="Dona Marlene">

- **Perfil:** 74 anos, aposentada, reside sozinha em Belo Horizonte.

- **Contexto:** Possui hipertensão e diabetes leve. É ativa, mas se sente sobrecarregada com a quantidade de comprimidos em horários diferentes.

- **Necessidades:** Uma interface com alto contraste (vermelho e branco) e fontes grandes. Alertas sonoros claros que não dependam apenas de notificações de texto.

- **Dor:** O medo constante de tomar a medicação em duplicidade ou esquecer a dose noturna.

<hr>

**2. Sr. Valdir (Usuário Final)**

<img src="img/srvaldir.jpeg" width="150" height="150" alt="Sr. Valdir">

- **Perfil:** 82 anos, ex-ferroviário, mora com o filho e a nora.

- **Contexto:** Recuperando-se de uma cirurgia cardíaca, faz uso de 8 medicamentos diferentes. Possui baixa destreza tecnológica.

- **Necessidades:** Registro simplificado de "Medicamento Tomado" com apenas um clique e visualização do estoque para avisar o filho quando o remédio estiver acabando.

- **Dor:** Dificuldade em ler as bulas e distinguir comprimidos de cores parecidas.

<hr>

**3. Mariana (Cuidadora Familiar)**

<img src="img/mariana.jpeg" width="150" height="150" alt="Mariana">

- **Perfil:** 45 anos, arquiteta, filha da Dona Marlene.

- **Contexto:** Rotina de trabalho intensa e viagens frequentes. Gerencia a saúde da mãe à distância.

- **Necessidades:** Monitorar em tempo real se a mãe confirmou a ingestão do medicamento. Receber alertas críticos caso uma dose seja pulada.

- **Dor:** Ansiedade por não saber se a mãe está seguindo o tratamento corretamente enquanto ela está no escritório.

<hr>

**4. Ricardo (Cuidador Profissional)**

<img src="img/ricardo.jpeg" width="150" height="150" alt="Ricardo">

- **Perfil:** 38 anos, técnico de enfermagem, cuidador do Sr. Valdir.

- **Contexto:** Atende em turnos de 12/36h. Precisa passar a responsabilidade para o próximo cuidador ou para a família com precisão.

- **Necessidades:** Um log (histórico) detalhado de horários e intercorrências. Função de "Relatório de Adesão" para apresentar à família.

- **Dor:** Falhas de comunicação na troca de turno que podem levar a erros na administração dos remédios.

<hr>

**5. Dr. Arnaldo (Médico Geriatra)**

<img src="img/drarnaldo.jpeg" width="150" height="150" alt="Dr. Arnaldo">

- **Perfil:** 55 anos, médico assistente de Marlene e Valdir.

- **Contexto:** Focado em medicina baseada em evidências e adesão terapêutica.

- **Necessidades:** Acessar dados precisos sobre a frequência de uso dos medicamentos prescritos para ajustar dosagens em consultas futuras.

- **Dor:** Pacientes que relatam que "estão tomando tudo certo", mas os exames clínicos mostram que a terapia não está surtindo efeito por falta de adesão.

<sub><em>Referência: CANVA (criação das imagens).</em></sub>

## Histórias de Usuários

Com base na análise das personas foram identificadas as seguintes histórias de usuários:

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
|Mariana (Cuidadora Familiar)  | Cadastrar minha conta e a da minha mãe no sistema           | Possamos ter perfis vinculados para monitoramento               |
|Marlene (Usuária Final)       | Receber um alerta visual e sonoro no horário do remédio                 | Eu não precise confiar apenas na minha memória |
|Valdir (Usuário Final)  | Confirmar a ingestão de um medicamento de forma simples           | O sistema registre que a dose foi tomada com sucesso               |
|Ricardo (Cuidador Profissional)       | Registrar observações/intercorrências sobre uma dose (ex: vômito)                 | O médico e a família saibam por que o remédio não foi absorvido |
|Dr. Arnaldo (Médico Geriatra)       | Visualizar um gráfico de adesão mensal do paciente                 | Eu possa tomar decisões clínicas baseadas em dados reais |
|Mariana (Cuidadora Familiar)       | Consultar farmácias próximas e preços via API externa                 | Eu possa repor o estoque de medicamentos de forma rápida e econômica |
|Desenvolvedor  | Persistir os dados de agendamento localmente via SQLite           | O aplicativo funcione mesmo se o idoso estiver sem internet momentaneamente               |

<sub><em>Referência: SCRUM GUIDE (2020).</em></sub>

## Modelagem do Processo de Negócio 

### Análise da Situação Atual

Atualmente, o controle de medicação para idosos no Brasil baseia-se majoritariamente em métodos analógicos, como o uso de cadernos, caixas organizadoras manuais ou a dependência exclusiva da memória do próprio paciente ou de familiares. Esse cenário é suscetível a falhas críticas, como a ingestão de doses duplicadas, esquecimentos ou erros de dosagem, o que compromete diretamente a saúde e o bem-estar (ODS 3). A falta de um registro digital centralizado dificulta o acompanhamento por médicos e cuidadores, gerando lacunas na continuidade do tratamento.

### Descrição Geral da Proposta

O **RemédioJá** propõe a digitalização e automação desse fluxo. A solução foca na interface entre o cuidador/idoso e a gestão de horários, utilizando notificações em tempo real e persistência de dados híbrida (SQLite para uso offline e NoSQL para sincronização em nuvem). Os limites do projeto englobam o cadastro do remédio até a confirmação da ingestão, permitindo que as oportunidades de melhoria se concentrem na precisão dos horários, visibilidade remota para o médico e redução do erro humano através de uma interface de alta legibilidade.

<sub><em>Referências: SQLITE; EXPO NOTIFICATIONS; JSON SERVER.</em></sub>

### Processo 1 – Cadastro e Agendamento de Medicamentos

Este processo descreve o fluxo inicial onde o usuário (Idoso ou Cuidador) insere os dados da prescrição no aplicativo para que o sistema assuma a responsabilidade pelos alertas.

**Oportunidades de Melhoria:**

- **Automação de Alertas:** Eliminação da configuração manual de alarmes externos no celular.
- **Integridade de Dados:** Armazenamento local (SQLite) garantindo que o agendamento funcione mesmo sem conectividade.
- **Validação:** Conferência de dados de dosagem antes da confirmação final.

![Processo 1](img/processo1_bpmn.png)

### Processo 2 – Registro de Ingestão e Monitoramento de Adesão

Este processo trata da interação crítica entre o usuário final e o aplicativo no momento exato da tomada do medicamento, bem como a subsequente persistência dos dados e geração de inteligência para o médico.

**Oportunidades de Melhoria:**

- **Decisão Ágil:** Interface simplificada com gatilhos claros para confirmação ou adiamento da dose.
- **Persistência Offline:** O uso do CRUD pessoal no SQLite garante que o registro de "Dose Tomada" seja salvo instantaneamente, mesmo em áreas sem conectividade.
- **Visão Clínica:** O monitoramento contínuo alimenta um dashboard específico para o médico, substituindo o relato subjetivo por dados concretos de adesão.

![Processo 2](img/processo2_bpmn.png)

## Indicadores de Desempenho

Apresente aqui os principais indicadores de desempenho e algumas metas para o processo. Atenção: as informações necessárias para gerar os indicadores devem estar contempladas no diagrama de classe. Colocar no mínimo 5 indicadores. 

Usar o seguinte modelo: 

![Indicadores de Desempenho](img/02-indic-desemp.png)

Obs.: todas as informações para gerar os indicadores devem estar no diagrama de classe a ser apresentado a posteriori. 

## Requisitos

### 1.Requisitos Funcionais (RF) 

| ID    | Descrição do Requisito                                                                                                            | Prioridade|
|-------|-----------------------------------------------------------------------------------------------------------------------------------|-----------|
| RF-01 | - Cadastro Simplificado do Idoso: Registo apenas com Nome, Telefone (validação por SMS) e foto de perfil.                         | Alta      |
| RF-02 | - Cadastro do Cuidador/Parente: Registo com E-mail e Telefone, permitindo a gestão de um ou mais perfis de idosos.                | Alta      |
| RF-03 | - Vinculação por QR Code: O idoso gera um código no ecrã e o parente digitaliza-o para conectar as contas instantaneamente.       | Alta      |
| RF-04 | - Gestão de Múltiplos Cuidadores (Plano Ouro): Permite que vários familiares monitorem o mesmo idoso (ex: filhos e enfermeira).   | Média     |
| RF-05 | - Escaneamento de Receita (IA/OCR): Extração automática do nome do remédio, dose e horários a partir de uma foto da receita.      | Alta      |
| RF-06 | - Agendamento Manual Assistido: Interface passo a passo com botões gigantes para inserção de dados quando a IA não for utilizada. | Alta      |
| RF-07 | - Configuração Remota (Plano Ouro): O cuidador pode adicionar ou alterar medicamentos no telemóvel do idoso à distância.          | Alta      | 
| RF-08 | - Validação de Dados: Ecrã de confirmação obrigatório após qualquer tipo de agendamento (IA ou manual).                           | Alta      |
| RF-09 | - Sistema de Alarmes Críticos: Avisos sonoros e visuais persistentes (com opção de "Soneca").                                     | Alta      |
| RF-10 | - Confirmação de Ingestão: Botão "Tomei" proeminente no ecrã de bloqueio.                                                         | Alta      |
| RF-11 | - Notificação de Incumprimento (Plano Ouro): Alerta enviado ao cuidador se o idoso não confirmar a dose após X minutos.           | Alta      |
| RF-12 | - Gestão de Estoque: Aviso automático quando o medicamento estiver prestes a acabar (ex: 3 dias antes).                           | Média     |
| RF-13 | - Botão SOS: Botão de pânico que liga para o cuidador e envia a localização GPS atualizada.                                       | Alta      |
| RF-14 | - Alerta de Bateria Baixa: Notifica o cuidador se o telemóvel do idoso estiver com menos de 10% de bateria.                       | Média     |
| RF-15 | - Relatório de Adesão (PDF): Documento mensal com a percentagem de doses tomadas corretamente para fins médicos.                  | Baixa     |
| RF-16 | - Permitir que o usuario faça login na sua conta com email e senha.                                                               | Baixa     |

<sub><em>Referências: OCR.SPACE API; EXPO NOTIFICATIONS; EXPO LOCATION; EXPO LOCAL AUTHENTICATION; BCRYPT.JS.</em></sub>

### 2. Requisitos Não Funcionais (RNF)
    
| ID    | Descrição do Requisito                                                                                                             | Prioridade|
|-------|------------------------------------------------------------------------------------------------------------------------------------|-----------|
| RNF01 |- Usabilidade para Idosos: Fontes $\ge$ 18pt, alto contraste, sem termos técnicos e áreas de clique de no mínimo $44 \times 44$ px. | Alta      |
| RNF02 |- Funcionamento Offline: Os alarmes agendados devem disparar mesmo sem internet.                                                    | Alta      |
| RNF03 |- Segurança e Privacidade (LGPD): Dados de saúde encriptados e partilha de informações apenas com cuidadores autorizados.           | Alta      |
| RNF04 |- Precisão da IA (OCR): Taxa de acerto superior a 90% para receitas impressas.                                                      | Alta      |
| RNF05 |- Autoinicialização: O app deve reativar os alarmes automaticamente se o telemóvel for reiniciado.                                  | Média     |
| RNF06 |- Sincronização em Tempo Real: Alterações feitas pelo cuidador devem refletir no telemóvel do idoso em poucos segundos.             | Média     |
| RNF07 |- Todas as ações críticas (ex.: alteração de medicação, envio de SOS) devem registrar logs seguros para fins de auditoria.          | Alta      |
| RNF08 |- A taxa de falha de disparo de alarmes deve ser inferior a 0,1%                                                                    | Alta      |
  
### 3. Restrições do Projeto (RE)

| ID    | Descrição do Requisito                                                                                                                   | Prioridade|
|-------|------------------------------------------------------------------------------------------------------------------------------------------|-----------|
| RE01 |- Multiplataforma: Desenvolvimento em Flutter ou React Native para correr em Android e iOS.                                                | Alta      |
| RE02 |- Consumo de Energia: O app não deve ultrapassar 5% do consumo diário de bateria.                                                          | Média     |
| RE03 |- Limitações de Sistema: Funcionalidades de "sobreposição de ecrã" para alarmes podem variar conforme a versão do Android/iOS.             | Alta      |
| RE04 |- Termos de Responsabilidade: Aviso jurídico obrigatório de que o app é uma ferramenta de auxílio e não substitui a supervisão humana.     | Alta      |
| RE05 |- Limite de Custos de IA: O uso do OCR (leitura de fotos) deve ser limitado no plano gratuito para garantir a saúde financeira do projeto. | Média     |

<sub><em>Referências: REACT NATIVE; EXPO; SQLITE.</em></sub>     
     
## Diagrama de Casos de Uso

O diagrama de casos de uso é um modelo gráfico essencial que segue a notação da Linguagem de Modelagem Unificada (UML) versão 2.5. Ele representa a interação entre os atores (usuários e sistemas externos) e o sistema **RemédioJá**, delimitando a fronteira do sistema e detalhando os Requisitos Funcionais (RF) através dos casos de uso e seus relacionamentos (inclusão, extensão e associação).

### Diagrama UML - Casos de Uso

```mermaid
graph TB
    subgraph Sistema["🏥 Sistema RemédioJá"]
        UC1["&#60;&#60;include&#62;&#62;<br/>Autenticar Usuário<br/>(RF-16)"]
        UC2["Cadastrar Conta - Idoso<br/>(RF-01)"]
        UC3["Cadastrar Conta - Cuidador<br/>(RF-02)"]
        UC4["Vincular Contas por QR Code<br/>(RF-03)"]
        UC5["Escanear Receita com OCR<br/>(RF-05)"]
        UC6["Realizar Agendamento Manual<br/>(RF-06)"]
        UC7["Validar Dados de Medicação<br/>(RF-08)"]
        UC8["Gerar Cronograma de Medicamentos<br/>"]
        UC9["Emitir Alertas de Medicação<br/>(RF-09)"]
        UC10["Confirmar Ingestão de Remédio<br/>(RF-10)"]
        UC11["Registrar Intercorrências<br/>"]
        UC12["Notificar Falha de Cumprimento<br/>(RF-11)"]
        UC13["Monitorar Adesão do Paciente<br/>"]
        UC14["Gerar Relatório de Adesão<br/>(RF-15)"]
        UC15["Gerenciar Estoque de Medicamentos<br/>(RF-12)"]
        UC16["Ativar Botão de Emergência SOS<br/>(RF-13)"]
        UC17["Gerenciar Múltiplos Cuidadores<br/>(RF-04)"]
        UC18["Configuração Remota de Medicações<br/>(RF-07)"]
        UC19["Monitorar Bateria do Dispositivo<br/>(RF-14)"]
    end

    %% Atores
    Idoso["👤 Idoso"]
    Cuidador["👥 Cuidador/<br/>Familiar"]
    CuidadorProf["👨‍⚕️ Cuidador<br/>Profissional"]
    Medico["🏥 Médico<br/>Geriatra"]
    SistemaOCR["🔧 Serviço OCR<br/>(API Externa)"]
    SistemaGPS["📍 Serviço GPS<br/>(API Externa)"]

    %% Relacionamentos - Idoso
    Idoso -->|participa| UC2
    Idoso -->|participa| UC1
    Idoso -->|participa| UC5
    Idoso -->|participa| UC6
    Idoso -->|participa| UC9
    Idoso -->|participa| UC10
    Idoso -->|participa| UC11
    Idoso -->|participa| UC15
    Idoso -->|participa| UC16

    %% Relacionamentos - Cuidador Familiar
    Cuidador -->|participa| UC3
    Cuidador -->|participa| UC1
    Cuidador -->|participa| UC4
    Cuidador -->|participa| UC6
    Cuidador -->|participa| UC13
    Cuidador -->|participa| UC12
    Cuidador -->|participa| UC15
    Cuidador -->|participa| UC17
    Cuidador -->|participa| UC18

    %% Relacionamentos - Cuidador Profissional
    CuidadorProf -->|participa| UC11
    CuidadorProf -->|participa| UC13

    %% Relacionamentos - Médico
    Medico -->|participa| UC13
    Medico -->|participa| UC14

    %% Relacionamentos - Serviços Externos
    SistemaOCR -->|interage| UC5
    SistemaGPS -->|interage| UC16

    %% Relacionamentos de Inclusão (<<include>>)
    UC5 -->|<<include>>| UC7
    UC6 -->|<<include>>| UC7
    UC7 -->|<<include>>| UC8
    UC10 -->|<<include>>| UC11
    UC13 -->|<<include>>| UC14

    %% Relacionamentos de Extensão (<<extend>>)
    UC9 -->|<<extend>>| UC12
    UC10 -->|<<extend>>| UC11
    UC16 -->|<<extend>>| UC19

    %% Relacionamentos de Generalização (Herança)
    CuidadorProf -.->|especialização de| Cuidador

    style Sistema fill:#e1f5ff
    style UC1 fill:#fff9c4
    style Idoso fill:#c8e6c9
    style Cuidador fill:#c8e6c9
    style CuidadorProf fill:#c8e6c9
    style Medico fill:#ffccbc
    style SistemaOCR fill:#f0f4c3
    style SistemaGPS fill:#f0f4c3
```

### Especificação de Atores

| ID | Ator | Descrição | Responsabilidades |
|:--:|------|-----------|-------------------|
| A1 | **Idoso** | Usuário final com limitações motoras e visuais | Registrar medicamentos, confirmar ingestão, ativar SOS, visualizar alertas |
| A2 | **Cuidador/Familiar** | Responsável pela supervisão remota do idoso | Vincular contas, adicionar/alterar medicamentos, monitorar adesão, receber notificações |
| A3 | **Cuidador Profissional** | Profissional de saúde que auxilia na administração | Registrar intercorrências, monitorar adesão, documentar ocorrências |
| A4 | **Médico Geriatra** | Profissional médico responsável pelo tratamento | Visualizar relatórios de adesão, analisar dados clínicos |
| A5 | **Sistema OCR (API Externa)** | Serviço de reconhecimento óptico de caracteres | Extrair dados de prescrições médicas em fotos |
| A6 | **Sistema GPS (API Externa)** | Serviço de geolocalização | Determinar localização para botão SOS e busca de farmácias |

### Descrição dos Casos de Uso

#### **GRUPO 1: AUTENTICAÇÃO E GERENCIAMENTO DE CONTAS**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC1** | Autenticar Usuário (RF-16) | Permite que o usuário acesse sua conta com e-mail e senha | Idoso, Cuidador, Médico | Usuário possuir conta criada | 1. Inserir e-mail e senha<br/>2. Sistema valida credenciais<br/>3. Usuário é autenticado | Usuário redirecionado para dashboard correspondente |
| **UC2** | Cadastrar Conta - Idoso (RF-01) | Registro simplificado do idoso com nome, telefone e foto | Idoso | Sistema disponível | 1. Acessar tela de cadastro<br/>2. Preencher dados<br/>3. Validar telefone via SMS<br/>4. Confirmar cadastro | Idoso registrado e autenticado |
| **UC3** | Cadastrar Conta - Cuidador (RF-02) | Registro de cuidador/familiar com e-mail e telefone | Cuidador | Sistema disponível | 1. Acessar tela de cadastro (opção Cuidador)<br/>2. Preencher e-mail, telefone, senha<br/>3. Confirmar cadastro | Cuidador registrado |
| **UC4** | Vincular Contas por QR Code (RF-03) | Conectar conta de cuidador à de idoso através de código QR | Cuidador | Ambos possuem contas criadas | 1. Idoso gera QR Code na tela<br/>2. Cuidador escaneia código<br/>3. Sistema confirma vinculação | Contas vinculadas; cuidador pode monitorar idoso |

---

#### **GRUPO 2: ENTRADA E VALIDAÇÃO DE DADOS DE MEDICAÇÃO**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC5** | Escanear Receita com OCR (RF-05) | Leitura automática de prescrição via foto com Inteligência Artificial (IA) e OCR | Idoso, Cuidador | Foto de receita clara | 1. Acessar módulo de escaneamento<br/>2. Fotografar receita<br/>3. Sistema processa via API OCR<br/>4. Incluir UC7 (Validar Dados) | Dados da prescrição extraídos |
| **UC6** | Realizar Agendamento Manual (RF-06) | Interface passo a passo com botões gigantes para entrada manual de medicamentos | Idoso, Cuidador | Sistema disponível | 1. Acessar tela de agendamento<br/>2. Preencher nome do remédio, dose, horários<br/>3. Incluir UC7 (Validar Dados) | Medicamento agendado |
| **UC7** | Validar Dados de Medicação (RF-08) | Ecrã obrigatório de confirmação dos dados inseridos | Idoso, Cuidador | Dados inseridos via UC5 ou UC6 | 1. Exibir resumo dos dados<br/>2. Usuário confirma ou corrige<br/>3. Incluir UC8 (Gerar Cronograma) | Dados validados e salvos |
| **UC8** | Gerar Cronograma de Medicamentos | Criação automática do cronograma com horários de dose | Sistema | UC7 concluído | 1. Sistema organiza horários<br/>2. Armazena em SQLite (offline)<br/>3. Sincroniza com servidor | Cronograma criado e persistido |

---

#### **GRUPO 3: GESTÃO DE MEDICAÇÃO E ALERTAS**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC9** | Emitir Alertas de Medicação (RF-09) | Notificações visuais e sonoras persistentes no horário da dose | Sistema | Cronograma criado | 1. Horário da dose é atingido<br/>2. Sistema dispara alerta (som + visual)<br/>3. Estender UC12 (Notificar Falha) se não confirmado em X minutos | Alerta exibido no dispositivo |
| **UC10** | Confirmar Ingestão de Remédio (RF-10) | Botão proeminente "TOMEI" no lock screen do idoso | Idoso | Alerta ativo | 1. Idoso pressiona botão "TOMEI"<br/>2. Incluir UC11 (Registrar Intercorrências)<br/>3. Registrar timestamp e confirmar | Ingestão confirmada; alerta encerrado |
| **UC11** | Registrar Intercorrências | Documentação de eventos anormais (vômito, recusa, etc.) | Idoso, Cuidador Profissional | Ingestão em progresso | 1. Usuário seleciona tipo de intercorrência<br/>2. Adiciona observações<br/>3. Salva registro | Intercorrência documentada para análise médica |
| **UC12** | Notificar Falha de Cumprimento (RF-11) | Alerta ao cuidador se idoso não confirmar dose após X minutos | Sistema, Cuidador | UC9 ativo há mais de X minutos sem confirmação | 1. Sistema detecta timeout<br/>2. Envia notificação ao cuidador<br/>3. Plano Ouro (RF-11) | Cuidador notificado |

---

#### **GRUPO 4: MONITORAMENTO E RELATÓRIOS**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC13** | Monitorar Adesão do Paciente | Dashboard de adesão em tempo real com gráficos e histórico | Cuidador, Cuidador Profissional, Médico | Medicamentos agendados e doses registradas | 1. Acessar dashboard de adesão<br/>2. Visualizar gráficos e timeline<br/>3. Incluir UC14 (Gerar Relatório) | Dados de adesão exibidos |
| **UC14** | Gerar Relatório de Adesão (RF-15) | Documento em Formato de Documento Portátil (PDF) mensal com percentual de adesão | Médico, Cuidador | Dados de adesão disponíveis | 1. Acessar módulo de relatórios<br/>2. Incluir UC13 (Monitorar Adesão)<br/>3. Exportar como PDF<br/>4. Salvar no dispositivo | PDF gerado e disponível |

---

#### **GRUPO 5: GESTÃO DE ESTOQUE E SUPORTE**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC15** | Gerenciar Estoque de Medicamentos (RF-12) | Aviso automático quando medicamento está prestes a acabar (3 dias antes) | Idoso, Cuidador | Medicamentos cadastrados | 1. Sistema monitora quantidade<br/>2. Detecta limiar de 3 dias<br/>3. Notifica idoso e cuidador | Notificação enviada; estoque atualizado |
| **UC16** | Ativar Botão de Emergência SOS (RF-13) | Botão de pânico que liga para cuidador e envia localização GPS | Idoso | Sistema disponível | 1. Idoso pressiona botão SOS<br/>2. Sistema obtém localização via UC19<br/>3. Conecta chamada telefônica<br/>4. Envia coordenadas GPS ao cuidador | Cuidador contatado e localizado |
| **UC19** | Monitorar Bateria do Dispositivo (RF-14) | Notifica cuidador se bateria do idoso está abaixo de 10% | Sistema, Cuidador | Aplicativo em execução | 1. Sistema verifica nível de bateria<br/>2. Se < 10%, estender UC16<br/>3. Enviar alerta ao cuidador | Cuidador notificado sobre bateria baixa |

---

#### **GRUPO 6: RECURSOS PREMIUM (PLANO OURO)**

| ID | Caso de Uso | Descrição | Ator Primário | Pré-condição | Fluxo Principal | Pós-condição |
|:--:|------------|-----------|:--:|:--:|:--:|:--:|
| **UC17** | Gerenciar Múltiplos Cuidadores (RF-04) | Permite que vários familiares monitorem o mesmo idoso | Idoso, Cuidador | Plano Ouro ativo | 1. Idoso/Cuidador acessa configurações<br/>2. Adiciona novos cuidadores por e-mail<br/>3. Define permissões de cada um | Múltiplos cuidadores vinculados |
| **UC18** | Configuração Remota de Medicações (RF-07) | Cuidador altera medicamentos no dispositivo do idoso remotamente | Cuidador | Plano Ouro ativo; contas vinculadas | 1. Cuidador acessa painel remoto<br/>2. Modifica medicamento<br/>3. Sistema sincroniza em tempo real<br/>4. Incluir UC8 (Gerar novo Cronograma) | Alteração refletida no dispositivo do idoso |

---

### Relacionamentos UML

#### **Relacionamentos de Inclusão (<<include>>)**
Representam funcionalidades **obrigatórias** e reutilizáveis:

- **UC5 →[<<include>>]→ UC7**: Escanear Receita **obrigatoriamente** inclui Validar Dados
- **UC6 →[<<include>>]→ UC7**: Agendamento Manual **obrigatoriamente** inclui Validar Dados
- **UC7 →[<<include>>]→ UC8**: Validação **obrigatoriamente** gera Cronograma
- **UC10 →[<<include>>]→ UC11**: Confirmação **pode** incluir Registro de Intercorrências
- **UC13 →[<<include>>]→ UC14**: Monitorar Adesão **obrigatoriamente** precede Gerar Relatório

#### **Relacionamentos de Extensão (<<extend>>)**
Representam comportamentos **opcionais** sob certas condições:

- **UC9 →[<<extend>>]→ UC12**: Emitir Alertas **estende** para Notificar Falha (se não confirmado em X minutos)
- **UC10 →[<<extend>>]→ UC11**: Confirmar Ingestão **pode estender** para Registrar Intercorrências (se houver evento anormal)
- **UC16 →[<<extend>>]→ UC19**: Botão SOS **estende** para Monitorar Bateria (como medida de emergência)

#### **Relacionamentos de Generalização**
Representam especialização de atores:

- **Cuidador Profissional** é uma especialização de **Cuidador Familiar** (herança de atores)

---

### Siglas Utilizadas no Diagrama

| Sigla | Significado | Contexto |
|-------|------------|----------|
| **RF** | Requisitos Funcionais | Identificadores dos requisitos (ex: RF-01, RF-05) |
| **OCR** | Reconhecimento Óptico de Caracteres | Tecnologia para leitura de prescrições médicas digitais |
| **IA** | Inteligência Artificial | Capacidade de processamento automático de imagens |
| **GPS** | Sistema de Posicionamento Global | Tecnologia para obtenção de coordenadas geográficas |
| **PDF** | Formato de Documento Portátil | Padrão de arquivo para exportação de relatórios |
| **LGPD** | Lei Geral de Proteção de Dados | Regulamentação de privacidade aplicável ao projeto |
| **UML** | Linguagem de Modelagem Unificada | Notação padrão internacional para diagramas de software |
| **RNF** | Requisitos Não Funcionais | Propriedades de qualidade do sistema |
| **SOS** | Save Our Souls (Pedido de Socorro) | Funcionalidade de emergência do sistema |
| **QR Code** | Quick Response Code | Código bidimensional para vinculação de contas |

<sub><em>Referências: OMG UML 2.5 (2015); LUCIDCHART; RATIONAL ROSE.</em></sub>

# Matriz de Rastreabilidade

A matriz de rastreabilidade é uma ferramenta usada para facilitar a visualização dos relacionamento entre requisitos e outros artefatos ou objetos, permitindo a rastreabilidade entre os requisitos e os objetivos de negócio. 

<img width="1698" height="648" alt="matriz" src="https://github.com/user-attachments/assets/465ae93f-0468-4a89-86e3-052a1b286d7a" />

# Gerenciamento de Projeto

<img width="1745" height="848" alt="gantt" src="https://github.com/user-attachments/assets/2acb2ad0-8db6-4654-bedb-8167771b9f42" />

<sub><em>Referências: MICROSOFT PLANNER; GITHUB.</em></sub>

## Gestão de Orçamento

<img width="435" height="158" alt="orcamento" src="https://github.com/user-attachments/assets/c5eb4259-d998-4efe-adbe-bb4340ac849b" />
