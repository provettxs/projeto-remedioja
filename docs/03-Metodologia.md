# Metodologia

A metodologia adotada para o desenvolvimento desse projeto foi o Scrum, uma abordagem ágil que organiza o trabalho em ciclos curtos chamados sprints. Esse método permite dividir o desenvolvimento em etapas menores, facilitando o planejamento, a execução e o acompanhamento das tarefas ao longo do projeto. Nesse contexto, a metodologia promove reuniões, que têm como objetivo:

- Identificar problemas e obstáculos;
- Atualizar o progresso e o andamento do projeto;
- Planejar os próximos passos de maneira colaborativa.

Dessa forma, o método ágil contribui para tornar o processo de desenvolvimento mais eficiente, além de favorecer a qualidade do produto final e a satisfação da equipe envolvida.

<sub><em>Referência: SCRUM GUIDE (2020).</em></sub>

## Relação de Ambientes de Trabalho

Os artefatos do projeto são desenvolvidos utilizando o React Native como principal framework para a criação da aplicação móvel. Os testes são realizados em dispositivos físicos. A tabela a seguir apresenta os ambientes de desenvolvimento utilizados e suas respectivas plataformas.

| Ambiente | Plataforma | Link de Acesso |
|------|--------------------|----|
| Repositório do projeto e código fonte | Github | [Repositório](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2026-1-e3-proj-mov-t5-remedioja.git) | 
| Framework | React Native | [Framework](https://reactnative.dev/) |
| Canal de reuniões | Discord | [Canal](https://discord.gg/xtuJNGhw) |
| Ambiente de Desenvolvimento | Expo | [Expo Dev](https://expo.dev) |
| Gerenciamento do Projeto | Teams Planner | [Quadro Kanban](https://teams.microsoft.com/l/entity/com.microsoft.teamspace.tab.planner/mytasks?tenantId=14cbd5a7-ec94-46ba-b314-cc0fc972a161&webUrl=https%3A%2F%2Ftasks.teams.microsoft.com%2Fteamsui%2FpersonalApp%2Falltasklists&context=%7B%22subEntityId%22%3A%22%2Fv1%2Fplan%2FEVrGAwE3s0qQcpecSNjw9mQAE7FV%22%7D) |

<sub><em>Referências: GITHUB; REACT NATIVE; DISCORD; EXPO; MICROSOFT PLANNER.</em></sub>

## Controle de Versão

A ferramenta de controle de versão adotada no projeto foi o
[Git](https://git-scm.com/), sendo que o [Github](https://github.com)
foi utilizado para hospedagem do repositório.

O projeto segue a seguinte convenção para o nome de branches:

- `main`: versão estável já testada do software
- `unstable`: versão já testada do software, porém instável
- `testing`: versão em testes do software
- `dev`: versão de desenvolvimento do software

Quanto à gerência de issues, o projeto adota a seguinte convenção para
etiquetas:

- `documentation`: melhorias ou acréscimos à documentação
- `bug`: uma funcionalidade encontra-se com problemas
- `enhancement`: uma funcionalidade precisa ser melhorada
- `feature`: uma nova funcionalidade precisa ser introduzida

<sub><em>Referência: GIT & GITHUB.</em></sub>

## Gerenciamento de Projeto

A equipe utiliza metodologias ágeis, tendo escolhido o Scrum como base para a definição do processo de desenvolvimento, visando entregas incrementais e foco total nas necessidades das personas mapeadas (como a Dona Marlene e o Sr. Valdir).

### Divisão de Papéis

A organização dos membros e suas respectivas funções foi estabelecida para garantir a cobertura de todas as frentes do projeto:

- **Scrum Master:** Leandro Amélio da Silva (Responsável pela facilitação dos ritos, remoção de impedimentos e organização da documentação).

- **Product Owner:** Higor Henrique Pereira Zanhe (Responsável pela priorização do backlog e garantia do valor de negócio para idosos e cuidadores).

- **Equipe de Desenvolvimento:** Enzo, Gabriel, Higor, Leandro e Lucas (Responsáveis pela implementação do código em React Native, integração com SQLite e APIs de OCR).

- **Equipe de Design/Qualidade:** Gabriel (Responsável pelo design de interface acessível e testes de usabilidade).

### Processo

Para a gestão das tarefas e organização das entregas, a equipe utiliza o Microsoft Planner. O quadro foi estruturado seguindo as fases do ciclo de vida do projeto (Inicialização, Planejamento, Execução, Monitoramento e Fechamento), permitindo a rastreabilidade entre a documentação acadêmica e o desenvolvimento técnico dos CRUDs em React Native.

<img width="1862" height="986" alt="Captura de tela 2026-03-24 201654" src="https://github.com/user-attachments/assets/651f0ed3-672e-4082-b19d-8a1da168ddf8" /><br>

**As tarefas estão divididas em Buckets para facilitar o foco:**

- **Inicialização:** Focada na entrega dos documentos estruturais (Metodologia, Arquitetura, Gerenciamento).

- **Planejamento:** Definição de escopo e critérios de aceitação.

- **Execução:** Desenvolvimento técnico (CRUD de Medicamentos, Alarmes, Notificações).

- **Monitoramento/Controle:** Relatórios de status e avaliações de desempenho.

### Ferramentas

As ferramentas empregadas no projeto foram selecionadas pela facilidade de colaboração remota e integração técnica:

| Ferramenta | Função | Justificativa|
|------------|--------|--------------|
|Microsoft Planner|Gestão de Tarefas|"Utilizado para marcar prazos, responsáveis e status de cada entrega do projeto."|
|VS Code / EXPO.dev |Editor de Código|Escolhido pela integração nativa com Git e suporte ao desenvolvimento React Native.|
|GitHub|Controle de Versão|Centraliza o código-fonte e permite o trabalho colaborativo via commits e pull requests.|
|WhatsApp / Teams|Comunicação|Ferramentas para reuniões de alinhamento e comunicação rápida entre os membros.|
|Figma / LucidChart|Design e Diagramas|Utilizados para desenhar as telas de alto contraste e modelar o Diagrama de Casos de Uso.|

<sub><em>Referências: MICROSOFT PLANNER; VS CODE; EXPO; GITHUB; WHATSAPP; FIGMA; LUCIDCHART.</em></sub>

## APIs e Serviços Utilizados

Para a implementação das funcionalidades do RemédioJá, foram utilizados módulos nativos do ecossistema Expo e React Native, responsáveis por fornecer acesso aos recursos do dispositivo móvel, além de serviços externos para autenticação, envio de e-mails e armazenamento em nuvem.

| API/Biblioteca              | Finalidade                                                              |
| --------------------------- | ----------------------------------------------------------------------- |
| Expo Notifications          | Criação de lembretes e notificações para horários de medicamentos.      |
| Expo Camera                 | Captura de imagens de receitas médicas e medicamentos.                  |
| Expo Image Picker           | Seleção de imagens da galeria do dispositivo.                           |
| Expo Image Manipulator      | Processamento e edição de imagens capturadas.                           |
| Expo Local Authentication   | Autenticação biométrica por impressão digital ou reconhecimento facial. |
| Expo Location               | Acesso à localização do dispositivo quando necessário.                  |
| Expo SQLite                 | Armazenamento local dos dados de medicamentos e usuários.               |
| Async Storage               | Persistência de configurações e preferências da aplicação.              |
| Expo File System            | Gerenciamento de arquivos locais.                                       |
| Expo Sharing                | Compartilhamento de informações e documentos.                           |
| Expo Device                 | Obtenção de informações do dispositivo.                                 |
| Expo Battery                | Monitoramento do estado da bateria do aparelho.                         |
| Expo Localization / i18next | Suporte à internacionalização e múltiplos idiomas.                      |
| Expo Haptics                | Feedback tátil para melhorar a experiência do usuário.                  |
| Expo Web Browser            | Abertura de páginas externas no navegador do dispositivo.               |
| Expo Crypto                 | Geração de hashes criptográficos para segurança de senhas.              |
| Expo Print                  | Geração de documentos PDF (relatórios de adesão).                       |
| Expo Secure Store           | Armazenamento seguro de dados sensíveis (chaves, tokens).               |
| Expo Splash Screen          | Controle da tela de abertura nativa do aplicativo.                      |
| Expo AV                     | Reprodução de sons e vídeos para feedback auditivo.                     |
| React Native DateTimePicker | Seleção de data e hora em formulários de medicamentos.                  |
| React Native QRCode SVG     | Geração de QR Code para vinculação de idoso e cuidador.                 |
| Firebase                    | Plataforma de desenvolvimento em nuvem (autenticação, banco de dados).  |
| SendGrid                    | Serviço de envio de e-mails transacionais (verificação de conta).       |

Essas bibliotecas foram selecionadas por oferecerem integração nativa com o React Native, documentação abrangente e compatibilidade com a plataforma Expo, contribuindo para a implementação das funcionalidades de acessibilidade, gerenciamento de medicamentos e experiência do usuário presentes no projeto.

<sub><em>Referências: EXPO DOCUMENTATION; REACT NATIVE DOCUMENTATION; EXPO NOTIFICATIONS; EXPO CAMERA; EXPO LOCAL AUTHENTICATION; EXPO SQLITE; I18NEXT; REACT I18NEXT; ASYNC STORAGE; EXPO CRYPTO; EXPO PRINT; EXPO SECURE STORE; EXPO SPLASH SCREEN; EXPO AV; REACT NATIVE DATETIMEPICKER; REACT NATIVE QRCODE SVG; FIREBASE; SENDGRID.</em></sub>
