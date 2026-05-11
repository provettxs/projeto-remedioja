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

O diagrama de casos de uso é o próximo passo após a elicitação de requisitos, que utiliza um modelo gráfico e uma tabela com as descrições sucintas dos casos de uso e dos atores. Ele contempla a fronteira do sistema e o detalhamento dos requisitos funcionais com a indicação dos atores, casos de uso e seus relacionamentos. 
```mermaid
flowchart LR

%% =========================
%% ATORES
%% =========================
Idoso((Idoso))
Cuidador((Cuidador/Familiar))
Medico((Médico))
SistemaOCR((Sistema OCR/API))

%% =========================
%% FRONTEIRA DO SISTEMA
%% =========================
subgraph Sistema [RemédioJá]

    %% --- AUTENTICAÇÃO E VÍNCULO ---
    UC1[RF-01 Cadastrar Idoso]
    UC2[RF-02 Cadastrar Cuidador]
    UC3[RF-03 Vincular Contas]

    %% --- ENTRADA DE DADOS ---
    UC4[RF-05 Escanear Receita]
    UC5[RF-06 Agendamento Manual]
    UC6[RF-08 Validar Dados]

    %% --- GESTÃO DE MEDICAÇÃO ---
    UC7[Gerar Cronograma]
    UC8[RF-09 Emitir Alertas]
    UC9[RF-10 Confirmar Ingestão]
    UC10[Registrar Intercorrência]

    %% --- MONITORAMENTO ---
    UC11[RF-11 Notificar Falha]
    UC12[Monitorar Adesão]
    UC13[RF-15 Gerar Relatório]

    %% --- SUPORTE ---
    UC14[RF-12 Gerenciar Estoque]
    UC15[RF-13 Botão SOS]

end

%% =========================
%% RELAÇÕES DOS ATORES
%% =========================

%% Idoso
Idoso --> UC1
Idoso --> UC4
Idoso --> UC5
Idoso --> UC8
Idoso --> UC9
Idoso --> UC10
Idoso --> UC14
Idoso --> UC15

%% Cuidador
Cuidador --> UC2
Cuidador --> UC3
Cuidador --> UC5
Cuidador --> UC12
Cuidador --> UC11
Cuidador --> UC14

%% Médico
Medico --> UC12
Medico --> UC13

%% Sistema externo
SistemaOCR --> UC4

%% =========================
%% RELAÇÕES UML (SIMULADAS)
%% =========================

%% INCLUDE (obrigatório)
UC4 -.->|<<include>>| UC6
UC5 -.->|<<include>>| UC6
UC6 -.->|<<include>>| UC7
UC12 -.->|<<include>>| UC13

%% EXTEND (opcional)
UC9 -.->|<<extend>>| UC10
UC8 -.->|<<extend>>| UC11

```

<sub><em>Referência: LUCIDCHART (ferramenta de diagramação).</em></sub>

# Matriz de Rastreabilidade

A matriz de rastreabilidade é uma ferramenta usada para facilitar a visualização dos relacionamento entre requisitos e outros artefatos ou objetos, permitindo a rastreabilidade entre os requisitos e os objetivos de negócio. 

<img width="1698" height="648" alt="matriz" src="https://github.com/user-attachments/assets/465ae93f-0468-4a89-86e3-052a1b286d7a" />

# Gerenciamento de Projeto

<img width="1745" height="848" alt="gantt" src="https://github.com/user-attachments/assets/2acb2ad0-8db6-4654-bedb-8167771b9f42" />

<sub><em>Referências: MICROSOFT PLANNER; GITHUB.</em></sub>

## Gestão de Orçamento

<img width="435" height="158" alt="orcamento" src="https://github.com/user-attachments/assets/c5eb4259-d998-4efe-adbe-bb4340ac849b" />
