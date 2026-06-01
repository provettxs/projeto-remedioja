# Registro de Testes de Usabilidade

O registro de testes de usabilidade é um documento ou planilha onde são coletadas e organizadas as informações sobre a experiência dos usuários ao interagir com um sistema. Ele inclui dados como tempo de execução de tarefas, taxa de sucesso, dificuldades encontradas, erros cometidos e _feedback_ dos usuários. Esse registro permite identificar padrões de uso, obstáculos/dificuldades encontrados na interface e oportunidades de melhoria, fornecendo _insights_ quantitativos e qualitativos para otimizar a experiência do usuário. Além disso, serve como base para análises, correções e futuras iterações do sistema, garantindo que ele atenda às necessidades do público-alvo de forma eficiente.

## Perfil dos usuários que participaram do teste
- Usuário 1: 45 anos, nível básico incompleto, conhecimento básico tecnologia
- Usuário 2: 18 anos, nível superior incompleto, conhecimento avançado tecnologia
- Usuário 3: 70 anos, nível básico incompleto, conhecimento básico tecnologia
- Usuário 4: 25 anos, nível superior completo, conhecimento avançado tecnologia
- Usuário 5: 28 anos, nível superior completo, conhecimento avançado tecnologia

##  Tabelas de Registro dos Testes de Usabilidade

###  Cenário 1: Autenticação e Entrada no Sistema
**Contexto:** O usuário realiza o login para acessar as funcionalidades do aplicativo.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 68s | 5 | Sim | O teclado do celular ativou a primeira letra maiúscula automaticamente na senha e ele não percebeu. | "As letras da senha ficam escondidas com bolinhas, prefiro ver o que estou digitando." |
| **Usuário 2** | 14s | 3 | Sim | Nenhum. | "Muito rápido, o fluxo é bem direto na tela." |
| **Usuário 3** | 112s | 8 | Sim | O corretor ortográfico do celular alterou o e-mail adicionando um espaço no final. | "O teclado do celular é muito junto para meus dedos. Fiquei na dúvida se tinha entrado." |
| **Usuário 4** | 19s | 3 | Sim | Nenhum. | "Simples e funcional." |
| **Usuário 5** | 16s | 3 | Sim | Nenhum. | "Sem barreiras de navegação." |

---

###  Cenário 2: Registro Manual de Medicamento
**Contexto:** O usuário realiza o cadastro de um novo remédio informando nome, dosagem e horários.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 134s | 11 | Sim | Digitou a dosagem por extenso no teclado alfabético em vez de usar o teclado numérico. | "Fiquei confuso se era para colocar em miligramas ou comprimidos." |
| **Usuário 2** | 38s | 6 | Sim | Nenhum. | "O formulário roda liso, muito prático." |
| **Usuário 3** | 210s | 15 | Sim | Teve dificuldade com o seletor de horas nativo do sistema operacional (rodinha de rolagem). | "Essa rodinha de escolher a hora me confundiu um pouco. Mas os botões são grandes." |
| **Usuário 4** | 42s | 6 | Sim | Nenhum. | "Campos bem intuitivos para cadastrar." |
| **Usuário 5** | 35s | 6 | Sim | Nenhum. | "Interface limpa e rápida." |

---

###  Cenário 3: Resposta ao Alarme de Medicamento
**Contexto:** O aplicativo dispara o alarme sonoro e vibratório e o idoso precisa confirmar que tomou a dose na tela de urgência.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 11s | 1 | Sim | Nenhum. | "O som alto ajuda muito a não esquecer e o botão verde é ótimo." |
| **Usuário 2** | 4s | 1 | Sim | Nenhum. | "Impossível errar essa tela, bem chamativa." |
| **Usuário 3** | 18s | 1 | Sim | Nenhum. | "Gostei do tamanho da letra do botão! Consegui ler sem os meus óculos." |
| **Usuário 4** | 6s | 1 | Sim | Nenhum. | "Excelente contraste de cores para emergências." |
| **Usuário 5** | 5s | 1 | Sim | Nenhum. | "Muito responsivo ao toque." |

---

###  Cenário 4: Confirmação de Dose Diária (Marcar como "tomado")
**Contexto:** O usuário acabou de tomar o seu medicamento do horário atual e precisa registrar no aplicativo que a dose foi ingerida corretamente.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 55s | 3 | Sim |Demorou a perceber que o status tinha mudado para 'tomado' devido a um feedback visual sutil. | "Eu cliquei, mas fiquei na dúvida se tinha ido mesmo até notar que o ícone mudou." |
| **Usuário 2** | 12s | 2 | Sim | Nenhum.|"Fácil e rápido. O botão de confirmar é grande e visível."  |
| **Usuário 3** | 45s | 4 | Sim | Clicou no nome do remédio para tentar confirmar antes de encontrar o botão específico.| "Achei que clicando no nome já confirmava, mas vi o botão de 'tomado' logo depois." |
| **Usuário 4** | 15s | 2 | Sim | Nenhum. | "Bem prático, gostei que o card ficou verdinho depois que eu cliquei." |
| **Usuário 5** | 20s | 2 | Sim |Nenhum.| "Simples e direto, sem enrolação." |

---

###  Cenário 5: Edição de um Medicamento Existente
**Contexto:** O usuário foi a uma consulta médica de retorno e o médico alterou a dosagem de um remédio que ele já toma. Ele precisa atualizar essa informação no aplicativo.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 115s | 14 | Sim |Não encontrou o botão de editar de imediato. Clicou várias vezes no nome do remédio esperando abrir o formulário antes de notar o menu de opções. |"O botão de editar fica muito escondido naqueles três pontinhos. Eu demorei bastante para achar."  |
| **Usuário 2** |42s | 5 | Sim | Nenhum.| "Foi tranquilo, já estou acostumado com menus assim." |
| **Usuário 3** | 143s| 18 | Sim |Tentou excluir o remédio para cadastrar um novo do zero com a dose certa, até perceber o botão "Editar" na tela de detalhes. | "Quase apaguei o remédio todo porque não via a opção de mudar só a dosagem. Podia ser mais claro." |
| **Usuário 4** | 38s| 4 | Sim |Nenhum. | "Achei bem rápido e prático." |
| **Usuário 5** | 45s| 5 | Sim | Nenhum.| "Não tive problemas, salvou certinho." |

---

###  Cenário 6: Exclusão ou Suspensão de um Medicamento
**Contexto:** O tratamento com um determinado antibiótico chegou ao fim (ou o médico mandou suspender o uso). O usuário precisa retirar esse remédio do aplicativo para parar de receber notificações.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 65s | 9 | Sim | Procurou um botão de "arquivar" nas configurações gerais do aplicativo antes de abrir o medicamento específico para tentar excluir. | "Fiquei com receio de clicar em excluir e apagar todo o histórico de quando eu tomei. Fiquei caçando um botão de 'desativar'." |
| **Usuário 2** | 28s| 3 | Sim |Nenhum. | "Rápido e prático, a mensagem de confirmação ajuda a não apagar sem querer." |
| **Usuário 3** | 93s| 12 | Sim | Entrou na tela de edição e tentou alterar a 'data final' para o dia anterior em vez de usar a função específica de exclusão/suspensão. | "Achei que se eu mudasse a data do fim do tratamento ele pararia de tocar sozinho. Demorei um pouco para achar o botão da lixeira." |
| **Usuário 4** | 25s| 3 | Sim | Nenhum.| "Super direto ao ponto, sumiu da lista na hora." |
| **Usuário 5** |22s | 3 | Sim |Nenhum. | "Fácil de achar e funcionou como eu esperava." |

---

###  Cenário 7: Consulta de Vínculos e Pacientes (Perfil Cuidador)
**Contexto:** O cuidador acessa o aplicativo para verificar quais idosos estão conectados à sua conta de monitoramento.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 55s | 4 | Sim | Demorou para localizar o ícone da barra de navegação inferior (Tabs). | "Achei a lista, mas a letra do nome do idoso estava um pouco clara." |
| **Usuário 2** | 15s | 2 | Sim | Nenhum. | "Navegação por abas embaixo na tela é muito comum, fácil de achar." |
| **Usuário 3** | - | - | Não | **Abandono por restrição de perfil** (O Usuário 3 é o Idoso de 70 anos e essa função é exclusiva do app do Cuidador). | "Não achei essa opção de ver pacientes no meu aplicativo." |
| **Usuário 4** | 12s | 2 | Sim | Nenhum. | "O vínculo pelo Firebase atualizou na hora." |
| **Usuário 5** | 14s | 2 | Sim | Nenhum. | "Visualização em lista bem limpa." |

---

###  Cenário 8: Verificação do Dashboard de Adesão (Histórico do Paciente)
**Contexto:** O cuidador abre o histórico gráfico para conferir a porcentagem de medicamentos tomados corretamente na semana.

| Usuário | Tempo Total (seg) | Quantidade de Toques | Tarefa foi concluída? (Sim/Não) | Erros Cometidos | Feedback do Usuário |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Usuário 1** | 45s | 2 | Sim | Teve dificuldade para interpretar o gráfico de pizza na tela do celular. | "O desenho é bonito, mas tive que olhar bem de perto para entender o vermelho." |
| **Usuário 2** | 12s | 1 | Sim | Nenhum. | "O gráfico entrega a métrica de adesão de forma imediata." |
| **Usuário 3** | - | - | Não | **Abandono** (Dificuldade de leitura e interpretação dos elementos visuais devido ao tamanho da tela). | "Tem muita informação pequena e junta nessa tela para a minha vista." |
| **Usuário 4** | 15s | 1 | Sim | Nenhum. | "Ótimo para o cuidador acompanhar o progresso médico." |
| **Usuário 5** | 11s | 1 | Sim | Nenhum. | "Dados bem distribuídos visualmente." |

---

##  Relatório dos Testes de Usabilidade

###  1. Métricas Quantitativas Consolidadas

*   **Taxa de Sucesso por Cenário:**
    *   **Cenário 1 (Login):** 100%
    *   **Cenário 2 (Cadastro de Remédio):** 100%
    *   **Cenário 3 (Tela de Alarme):** 100%
    *   **Cenário 4 (Botão tomado):** 100%
    *   **Cenário 5 (Edição de Remedio):** 100%
    *   **Cenário 6 (Exclusão de Remedio):** 100%
    *   **Cenário 7 (Lista de Pacientes):** 80% *(1 desvio planejado por perfil de Idoso)*
    *   **Cenário 8 (Dashboard):** 80% *(1 abandono real por barreira de acessibilidade visual)*
*   **Tempo Médio para Completar cada Cenário:**
    *   **Cenário 1:** 51.8 segundos
    *   **Cenário 2:** 91.4 segundos
    *   **Cenário 3:** 8.8 segundos
    *   **Cenário 4:** 29,4 segundos
    *   **Cenário 5:** 76,6 segundos
    *   **Cenário 6:** 46,6 segundos
    *   **Cenário 7:** 24.0 segundos *(Considerando apenas usuários qualificados)*
    *   **Cenário 8:** 20.7 segundos *(Considerando apenas usuários qualificados)*
*   **Número Médio de Erros Cometidos por Tarefa:** 1.2 erros por usuário (concentrados nos participantes de perfil técnico básico).
*   **Taxa de Abandono Geral:** 5% (2 tarefas não concluídas de um total de 40 interações).

---

###  2. Análise de Padrões e Principais Dificuldades

1.  **Tratamento de Automações Mobile (Cenário 1):** Usuários idosos frequentemente caem em armadilhas de teclado nativo de smartphones, como primeiras letras convertidas em maiúsculas automaticamente em campos de senha sensíveis ao caso (`secureTextEntry`) ou o corretor inserindo espaços extras.
2.  **Urgência vs Acessibilidade (Cenário 3):** A resposta ao alarme foi o maior sucesso do ecossistema. O uso de um botão com dimensões expandidas e cores de alto contraste eliminou completamente a taxa de erro, mesmo para usuários com restrições visuais acentuadas.
3.  **Complexidade de Gráficos (Cenário 5):** Telas com dados estatísticos compactados e legendas de tamanho reduzido geram cansaço visual e exclusão cognitiva para usuários da terceira idade.

---

###  3. Classificação dos Problemas por Nível de Prioridade

####  Crítico (Impede o uso do sistema)
*   **Falta de sanitização de strings no Login:** O e-mail aceitava caracteres brancos no final (`"nome@email.com "`), bloqueando a entrada do usuário de forma silenciosa.
    *   *Ação Corretiva:* Inclusão de `.trim().toLowerCase()` nas rotas de tratamento de dados de autenticação.

####  Moderado (Dificulta a experiência, mas não impede)
*   **Seletor de Tempo Nativo do S.O.:** O componente de escolha de horários em formato de "rodinha" causou confusão em usuários mais velhos, que erraram o turno do medicamento.
    *   *Ação Corretiva:* Alterar o seletor para formato de entrada numérica de 24 horas direto.
*   **Sincronização de Vínculos ("Paciente Sem Nome"):** A listagem trazia apenas o ID cru vindo do Firebase, dificultando a identificação imediata do idoso pelo cuidador.
    *   *Ação Corretiva:* Integração de um `getDoc` encadeado para buscar a string com o nome cadastrado na coleção do banco.

####  Leve (Pode ser melhorado para otimizar)
*   **Contraste e tamanho de fontes em subtextos:** As legendas dos dashboards apresentaram fontes inferiores a 14sp, gerando reclamações sobre a visibilidade do histórico.
    *   *Ação Corretiva:* Padronizar todas as fontes secundárias informativas do app para o tamanho mínimo de 16sp.
