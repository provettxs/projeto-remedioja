# Especificações do Projeto

Esta seção detalha a estrutura técnica e funcional do **RemédioJá**, um assistente móvel desenvolvido em React Native para otimizar a adesão de medicamentos de idosos, em conformidade com a **ODS 3 (Saúde e Bem-Estar)**. A definição do problema parte da dificuldade de autogerenciamento de polifarmácia na terceira idade e da ansiedade de cuidadores, propondo como solução uma interface intuitiva com monitoramento remoto e alertas persistentes. Para fundamentar esta especificação, utilizamos o mapeamento de **Personas** e a técnica de **Histórias de Usuários** para garantir que o desenvolvimento seja centrado no usuário, além de elencar **Requisitos Funcionais (RF), Não Funcionais (RNF)** e as **Restrições** que orientam o uso de **SQLite, JSONServer** e APIs externas. Toda a organização do backlog e a priorização das entregas seguem a metodologia ágil **Scrum**, assegurando a rastreabilidade entre as necessidades dos stakeholders e a implementação técnica da equipe.

## Personas

**1. Dona Marlene (Usuária Final)**

- **Perfil:** 74 anos, aposentada, reside sozinha em Belo Horizonte.

- **Contexto:** Possui hipertensão e diabetes leve. É ativa, mas se sente sobrecarregada com a quantidade de comprimidos em horários diferentes.

- **Necessidades:** Uma interface com alto contraste (vermelho e branco) e fontes grandes. Alertas sonoros claros que não dependam apenas de notificações de texto.

- **Dor:** O medo constante de tomar a medicação em duplicidade ou esquecer a dose noturna.

<hr>

**2. Sr. Valdir (Usuário Final)**

- **Perfil:** 82 anos, ex-ferroviário, mora com o filho e a nora.

- **Contexto:** Recuperando-se de uma cirurgia cardíaca, faz uso de 8 medicamentos diferentes. Possui baixa destreza tecnológica.

- **Necessidades:** Registro simplificado de "Medicamento Tomado" com apenas um clique e visualização do estoque para avisar o filho quando o remédio estiver acabando.

- **Dor:** Dificuldade em ler as bulas e distinguir comprimidos de cores parecidas.

<hr>

**3. Mariana (Cuidadora Familiar)**

- **Perfil:** 45 anos, arquiteta, filha da Dona Marlene.

- **Contexto:** Rotina de trabalho intensa e viagens frequentes. Gerencia a saúde da mãe à distância.

- **Necessidades:** Monitorar em tempo real se a mãe confirmou a ingestão do medicamento. Receber alertas críticos caso uma dose seja pulada.

- **Dor:** Ansiedade por não saber se a mãe está seguindo o tratamento corretamente enquanto ela está no escritório.

<hr>

**4. Ricardo (Cuidador Profissional)**

- **Perfil:** 38 anos, técnico de enfermagem, cuidador do Sr. Valdir.

- **Contexto:** Atende em turnos de 12/36h. Precisa passar a responsabilidade para o próximo cuidador ou para a família com precisão.

- **Necessidades:** Um log (histórico) detalhado de horários e intercorrências. Função de "Relatório de Adesão" para apresentar à família.

- **Dor:** Falhas de comunicação na troca de turno que podem levar a erros na administração dos remédios.

<hr>

**5. Dr. Arnaldo (Médico Geriatra)**

- **Perfil:** 55 anos, médico assistente de Marlene e Valdir.

- **Contexto:** Focado em medicina baseada em evidências e adesão terapêutica.

- **Necessidades:** Acessar dados precisos sobre a frequência de uso dos medicamentos prescritos para ajustar dosagens em consultas futuras.

- **Dor:** Pacientes que relatam que "estão tomando tudo certo", mas os exames clínicos mostram que a terapia não está surtindo efeito por falta de adesão.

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

## Modelagem do Processo de Negócio 

### Análise da Situação Atual

Apresente aqui os problemas existentes que viabilizam sua proposta. Apresente o modelo do sistema como ele funciona hoje. Caso sua proposta seja inovadora e não existam processos claramente definidos, apresente como as tarefas que o seu sistema pretende implementar são executadas atualmente, mesmo que não se utilize tecnologia computacional. 

### Descrição Geral da Proposta

Apresente aqui uma descrição da sua proposta abordando seus limites e suas ligações com as estratégias e objetivos do negócio. Apresente aqui as oportunidades de melhorias.

### Processo 1 – NOME DO PROCESSO

Apresente aqui o nome e as oportunidades de melhorias para o processo 1. Em seguida, apresente o modelo do processo 1, descrito no padrão BPMN. 

![Processo 1](img/02-bpmn-proc1.png)

### Processo 2 – NOME DO PROCESSO

Apresente aqui o nome e as oportunidades de melhorias para o processo 2. Em seguida, apresente o modelo do processo 2, descrito no padrão BPMN.

![Processo 2](img/02-bpmn-proc2.png)

## Indicadores de Desempenho

Apresente aqui os principais indicadores de desempenho e algumas metas para o processo. Atenção: as informações necessárias para gerar os indicadores devem estar contempladas no diagrama de classe. Colocar no mínimo 5 indicadores. 

Usar o seguinte modelo: 

![Indicadores de Desempenho](img/02-indic-desemp.png)
Obs.: todas as informações para gerar os indicadores devem estar no diagrama de classe a ser apresentado a posteriori. 

## Requisitos

### 1.Requisitos Funcionais (RF) 
 
| ID    | Descrição do Requisito                                                                                                            | Prioridade|
|-------|-----------------------------------------------------------------------------------------------------------------------------------|-----------|
| RF-01 | Cadastro Simplificado do Idoso: Registo apenas com Nome, Telefone (validação por SMS) e foto de perfil.                           | Alta      |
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
     
## Diagrama de Casos de Uso

O diagrama de casos de uso é o próximo passo após a elicitação de requisitos, que utiliza um modelo gráfico e uma tabela com as descrições sucintas dos casos de uso e dos atores. Ele contempla a fronteira do sistema e o detalhamento dos requisitos funcionais com a indicação dos atores, casos de uso e seus relacionamentos. 

As referências abaixo irão auxiliá-lo na geração do artefato “Diagrama de Casos de Uso”.

> **Links Úteis**:
> - [Criando Casos de Uso](https://www.ibm.com/docs/pt-br/elm/6.0?topic=requirements-creating-use-cases)
> - [Como Criar Diagrama de Caso de Uso: Tutorial Passo a Passo](https://gitmind.com/pt/fazer-diagrama-de-caso-uso.html/)
> - [Lucidchart](https://www.lucidchart.com/)
> - [Astah](https://astah.net/)
> - [Diagrams](https://app.diagrams.net/)

# Matriz de Rastreabilidade

A matriz de rastreabilidade é uma ferramenta usada para facilitar a visualização dos relacionamento entre requisitos e outros artefatos ou objetos, permitindo a rastreabilidade entre os requisitos e os objetivos de negócio. 

A matriz deve contemplar todos os elementos relevantes que fazem parte do sistema, conforme a figura meramente ilustrativa apresentada a seguir.

![Exemplo de matriz de rastreabilidade](img/02-matriz-rastreabilidade.png)

> **Links Úteis**:
> - [Artigo Engenharia de Software 13 - Rastreabilidade](https://www.devmedia.com.br/artigo-engenharia-de-software-13-rastreabilidade/12822/)
> - [Verificação da rastreabilidade de requisitos usando a integração do IBM Rational RequisitePro e do IBM ClearQuest Test Manager](https://developer.ibm.com/br/tutorials/requirementstraceabilityverificationusingrrpandcctm/)
> - [IBM Engineering Lifecycle Optimization – Publishing](https://www.ibm.com/br-pt/products/engineering-lifecycle-optimization/publishing/)


# Gerenciamento de Projeto

De acordo com o PMBoK v6 as dez áreas que constituem os pilares para gerenciar projetos, e que caracterizam a multidisciplinaridade envolvida, são: Integração, Escopo, Cronograma (Tempo), Custos, Qualidade, Recursos, Comunicações, Riscos, Aquisições, Partes Interessadas. Para desenvolver projetos um profissional deve se preocupar em gerenciar todas essas dez áreas. Elas se complementam e se relacionam, de tal forma que não se deve apenas examinar uma área de forma estanque. É preciso considerar, por exemplo, que as áreas de Escopo, Cronograma e Custos estão muito relacionadas. Assim, se eu amplio o escopo de um projeto eu posso afetar seu cronograma e seus custos.

## Gerenciamento de Tempo

Com diagramas bem organizados que permitem gerenciar o tempo nos projetos, o gerente de projetos agenda e coordena tarefas dentro de um projeto para estimar o tempo necessário de conclusão.

![Diagrama de rede simplificado notação francesa (método francês)](img/02-diagrama-rede-simplificado.png)

O gráfico de Gantt ou diagrama de Gantt também é uma ferramenta visual utilizada para controlar e gerenciar o cronograma de atividades de um projeto. Com ele, é possível listar tudo que precisa ser feito para colocar o projeto em prática, dividir em atividades e estimar o tempo necessário para executá-las.

![Gráfico de Gantt](img/02-grafico-gantt.png)

## Gerenciamento de Equipe

O gerenciamento adequado de tarefas contribuirá para que o projeto alcance altos níveis de produtividade. Por isso, é fundamental que ocorra a gestão de tarefas e de pessoas, de modo que os times envolvidos no projeto possam ser facilmente gerenciados. 

![Simple Project Timeline](img/02-project-timeline.png)

## Gestão de Orçamento

O processo de determinar o orçamento do projeto é uma tarefa que depende, além dos produtos (saídas) dos processos anteriores do gerenciamento de custos, também de produtos oferecidos por outros processos de gerenciamento, como o escopo e o tempo.

![Orçamento](img/02-orcamento.png)
