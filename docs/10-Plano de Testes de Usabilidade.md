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

Abaixo, cinco cenários principais para o RemedioJá:

**Cenário 1 – Registro manual de medicamento**

**Objetivo:** Avaliar a facilidade em registrar manualmente um remedio.

**Contexto:** Foi receitado uma remedio para o usuario e ele deve registrar na aplicação para receber notificaçoes para lembra-lo de fazer o uso do mesmo.

**Tarefa(s):** 
- Acessar a página de login e entrar com sua conta.
- Clicar em "Adicionar novo remedio".
- Preencher informações (nome do remedio, dosagem, duração, hora da dosagem e repetição de dosagem).
- Publicar o registro.

**Critério(s) de Sucesso(s):** O usuário conclui o registro em até 5 minutos sem auxílio e confirma que os dados foram salvos.


---

**Cenário 2 – Confirmação de dose diária (Marcar como "tomado")**

**Objetivo:** Avaliar a eficiência e usabilidade do processo de registrar que um remédio foi ingerido.

**Contexto:** O usuário acabou de tomar o seu medicamento do horário atual e precisa registrar no aplicativo que a dose foi ingerida corretamente para manter seu histórico em dia.

**Tarefa(s):** 
- Acessar a tela principal (dashboard) ou a lista de atividades do dia.
- Localizar o lembrete do medicamento agendado para o horário atual.
- Clicar na opção para confirmar a ingestão (ex: botão "Tomado" ou um check).
- Verificar se o status do medicamento foi atualizado visualmente na tela.

**Critério(s) de Sucesso(s):** O usuário encontra a funcionalidade rapidamente e conclui a confirmação da dose em menos de 1 minuto, compreendendo o feedback visual de sucesso do aplicativo.

---
**Cenário 3 – Edição de um medicamento existente.**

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

**Cenário 4 – Exclusão ou suspensão de um medicamento**

**Objetivo:** Avaliar a facilidade de interromper os alertas removendo ou arquivando um remédio que não é mais necessário.

**Contexto:** O tratamento com um determinado antibiótico chegou ao fim (ou o médico mandou suspender o uso). O usuário precisa retirar esse remédio do aplicativo para parar de receber notificações.

**Tarefa(s):** 
- Acessar a lista de medicamentos ativos.
- Localizar o medicamento que teve o tratamento finalizado.
- Encontrar a opção de "Excluir", "Arquivar" ou "Suspender".
- Confirmar a ação na mensagem de aviso do sistema (se houver).
- Verificar se o medicamento não aparece mais na lista de lembretes ativos.

**Critério(s) de Sucesso(s):** O usuário conclui a remoção em até 2 minutos, sem auxílio, e tem clareza de que não receberá mais notificações sobre aquele medicamento específico.

---

**Cenário 5 – Monitoramento da adesão do paciente pelo médico**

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

Os dados coletados devem ajudar a entender a experiência dos usuários e os dados podem ser coletados por observação direta incluindo métricas quantitativas (quantidade de cliques, número de erros, tempo gasto para cada tarefa etc.), métricas qualitativas (dificuldades, comentários etc.) e questionários pós-teste (A interface foi fácil de entender? Você encontrou dificuldades em alguma etapa? O que poderia ser melhorado?)

Para cada voluntário do teste, é fundamental coletar e apresentar todos os dados/métricas previamente definidos, mas não se esqueça: atendendo à LGPD (Lei Geral de Proteção de Dados), nenhum dado sensível, que permita identificar o voluntário, deverá ser apresentado).

As referências abaixo irão auxiliá-lo na geração do artefato "Plano de Testes de Usabilidade".

> **Links Úteis**:
> - [Teste De Usabilidade: O Que É e Como Fazer Passo a Passo (neilpatel.com)](https://neilpatel.com/br/blog/teste-de-usabilidade/)
> - [Teste de usabilidade: tudo o que você precisa saber! | by Jon Vieira | Aela.io | Medium](https://medium.com/aela/teste-de-usabilidade-o-que-voc%C3%AA-precisa-saber-39a36343d9a6/)
> - [Planejando testes de usabilidade: o que (e o que não) fazer | iMasters](https://imasters.com.br/design-ux/planejando-testes-de-usabilidade-o-que-e-o-que-nao-fazer/)
> - [Ferramentas de Testes de Usabilidade](https://www.usability.gov/how-to-and-tools/resources/templates.html)
