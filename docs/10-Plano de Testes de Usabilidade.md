# Plano de Testes de Usabilidade

Os testes de usabilidade têm como objetivo avaliar a qualidade da interface da aplicação **RemedioJá**, garantindo que os usuários consigam utilizar o sistema de maneira simples, eficiente e satisfatória.


## Definição do(s) objetivo(s)

O plano de testes visa:

- Avaliar a facilidade de uso da plataforma, verificando se os usuários conseguem cadastrar remedios sem dificuldades.
- Identificar barreiras na navegação e interação, como botões pouco intuitivos ou interfaces confusas.
- Mensurar eficiência e satisfação, analisando o tempo para realizar tarefas e a percepção de clareza da interface.
- Testar acessibilidade, considerando diferentes perfis de usuários, incluindo pessoas com pouca familiaridade com tecnologia.

## Seleção dos participantes

**Público-alvo:**
- Idosos que fazem uso de remedios diarios.
- Cuidadores de idosos como familiares ou responsaveis.
- Medicos de idosos.

**Critérios de Seleção:**
- Diversidade de idade (jovens, adultos e idosos).
- Diferentes níveis de experiência com tecnologia (iniciante, intermediário, avançado).
- Pessoas com necessidades especiais.

## Definição de cenários de teste

Abaixo,  principais cenários para o RemedioJá:

**Cenário 1 – Autenticação e Entrada no Sistema.**

**Objetivo:** Avaliar a clareza, a facilidade e a eficiência do processo de login no aplicativo.

**Contexto:** O usuário realiza o login para acessar as funcionalidades do aplicativo.

**Tarefa(s):** 
- Abrir o aplicativo e localizar a área de login.
- Preencher os campos obrigatórios com suas credenciais (e-mail e senha).
- Clicar no botão de "Entrar no APP".
- Confirmar se o acesso foi concedido e se a tela principal foi carregada.

**Critério(s) de Sucesso(s):** O usuário consegue concluir o login de forma intuitiva em até 1 minuto, sem pedir ajuda, e compreende o que deve ser feito caso erre a senha.

---

**Cenário 2 – Registro Manual de Medicamento.**

**Objetivo:** Avaliar a facilidade em registrar manualmente um remedio.

**Contexto:** Foi receitado uma remedio para o usuario e ele deve registrar na aplicação para receber notificaçoes para lembra-lo de fazer o uso do mesmo.

**Tarefa(s):** 
- Acessar a página de login e entrar com sua conta.
- Clicar em "Adicionar novo remedio".
- Preencher informações (nome do remedio, dosagem, duração, hora da dosagem e repetição de dosagem).
- Publicar o registro.

**Critério(s) de Sucesso(s):** O usuário conclui o registro em até 5 minutos sem auxílio e confirma que os dados foram salvos.


---

**Cenário 3 – Resposta ao Alarme de Medicamento.**

**Objetivo:** Avaliar a percepção do alerta e a facilidade de interação do usuário com a tela de alarme/urgência para confirmar a ingestão do remédio.

**Contexto:** O aplicativo dispara o alarme sonoro e vibratório e o usuario precisa confirmar que tomou a dose na tela de urgência.

**Tarefa(s):** 
- Reconhecer o disparo do alarme (som e vibração) vindo do aplicativo.
- Visualizar e compreender as informações destacadas na tela de urgência (nome do medicamento e dosagem).
- Interagir com a tela para confirmar que a dose foi tomada (ex: clicar no botão grande de "Confirmar")

**Critério(s) de Sucesso(s):** O usuário percebe o alarme, compreende qual remédio deve tomar e consegue confirmar a ingestão em até 1 minuto de forma autônoma, sem demonstrar confusão com a interface.

---

**Cenário 4 – Confirmação de Dose Diária (Marcar como "tomado").**

**Objetivo:** Avaliar a eficiência e usabilidade do processo de registrar que um remédio foi ingerido.

**Contexto:** O usuário acabou de tomar o seu medicamento do horário atual e precisa registrar no aplicativo que a dose foi ingerida corretamente.

**Tarefa(s):** 
- Acessar a tela principal (dashboard) ou a lista de atividades do dia.
- Localizar o lembrete do medicamento agendado para o horário atual.
- Clicar na opção para confirmar a ingestão (botão "Marcar como tomado")
- Verificar se o status do medicamento foi atualizado visualmente na tela.

**Critério(s) de Sucesso(s):** O usuário encontra a funcionalidade rapidamente e conclui a confirmação da dose em menos de 1 minuto, compreendendo o feedback visual de sucesso do aplicativo.

---
**Cenário 5 – Edição de um Medicamento Existente.**

**Objetivo:** Avaliar a clareza e a facilidade em alterar os dados de um tratamento já cadastrado.

**Contexto:** O usuário foi a uma consulta médica de retorno e o médico alterou a dosagem de um remédio que ele já toma. Ele precisa atualizar essa informação no aplicativo.

**Tarefa(s):** 
- Acessar a lista de medicamentos cadastrados.
- Localizar e selecionar o medicamento específico que precisa ser alterado.
- Encontrar a opção de "Editar".
- Alterar a informação da dosagem para a nova quantidade receitada.
- Salvar as alterações.

**Critério(s) de Sucesso(s):** O usuário consegue localizar o medicamento e salvar a nova dosagem em até 3 minutos, sem cometer erros críticos ou precisar recomeçar o processo.

---

**Cenário 6 – Exclusão ou Suspensão de um Medicamento.**

**Objetivo:** Avaliar a facilidade de interromper os alertas removendo ou arquivando um remédio que não é mais necessário.

**Contexto:** O tratamento com um determinado antibiótico chegou ao fim (ou o médico mandou suspender o uso). O usuário precisa retirar esse remédio do aplicativo para parar de receber notificações.

**Tarefa(s):** 
- Acessar a lista de medicamentos ativos.
- Localizar o medicamento que teve o tratamento finalizado.
- Encontrar a opção de "Excluir".
- Confirmar a ação na mensagem de aviso do sistema (se houver).
- Verificar se o medicamento não aparece mais na lista de lembretes ativos.

**Critério(s) de Sucesso(s):** O usuário conclui a remoção em até 2 minutos, sem auxílio, e tem clareza de que não receberá mais notificações sobre aquele medicamento específico.

---

**Cenário 7 – Consulta de Vínculos e Pacientes (Medico/Cuidador).**

**Objetivo:** Avaliar a clareza e a facilidade de navegação para um Nedico/cuidador localizar e visualizar a lista de idosos sob o seu monitoramento.

**Contexto:** O medico/cuidador acessa o aplicativo para verificar quais idosos estão conectados à sua conta de monitoramento.

**Tarefa(s):** 
- Acessar o aplicativo utilizando uma conta já logada com o perfil de Medico/cuidador.
- Identificar e acessar a seção destinada a "Pacientes", no menu principal.
- Visualizar a lista de perfis conectados.
- Selecionar o perfil de um idoso específico para confirmar se a navegação leva corretamente às informações ou ao histórico daquela pessoa.

**Critério(s) de Sucesso(s):** O usuário encontra a lista de idosos vinculados rapidamente, em até 1 minuto, sem hesitação prolongada ou erros de clique, compreendendo perfeitamente quem são as pessoas sob os seus cuidados.

---

**Cenário 8 – Verificação do Dashboard de Adesão (Histórico do Paciente).**

**Objetivo:** Avaliar a facilidade e a rapidez com que o médico consegue acessar e interpretar os dados de tratamento de um de seus pacientes.

**Contexto:** O médico está em uma consulta de retorno com o paciente e precisa verificar no sistema se ele seguiu corretamente a prescrição do tratamento contínuo nos ultimos dias.

**Tarefa(s):** 
- Acessar a página de login e entrar com sua conta de profissional de saúde.
- Selecionar no modal o paciente que deseja visualizar os dados.
- Acessar o histórico de adesão do paciente e visualizar as informações dos ultimos 7 dias.
- Identificar visualmente os dias em que houve esquecimento, atraso ou confirmação de uso do medicamento.

**Critério(s) de Sucesso(s):** O médico consegue localizar o prontuário virtual do paciente em até 2 minutos, sem pedir ajuda, e interpreta corretamente os dados apresentados na tela.

---

## Métodos de coleta de dados

Durante cada teste, serão registrados:

**Métricas Quantitativas:**
- Tempo de execução de cada tarefa.
- Número de cliques.
- Taxa de erros ou necessidade de ajuda.

**Métricas Qualitativas:**
- Dificuldades relatadas espontaneamente.
- Comentários sobre clareza, estética e organização da interface.

**Questionário Pós-Teste:**
- “A interface foi fácil de entender?”
- “Você encontrou dificuldades em alguma etapa?”
- “O que poderia ser melhorado?”

Todos os dados serão anonimizados para atender à **LGPD**, evitando coleta de informações pessoais ou sensíveis dos participantes.
