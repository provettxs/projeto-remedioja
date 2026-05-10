# Registro de Testes de Software

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>, <a href="8-Plano de Testes de Software.md"> Plano de Testes de Software</a>

## CT01 – Cadastrar usuário

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-01 - Cadastro Simplificado do Idoso: Registo apenas com Nome, Telefone (validação por SMS) e foto de perfil. |
| **Descrição do Teste na Aplicação** |  |
| **Critério de Êxito** | Cadastro realizado com sucesso e usuário autenticado. |
| **Registro de Evidência** | |

## CT02 – Login Usuario

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-16 - Permitir que o usuario faça login na sua conta com email e senha. |
| **Descrição do Teste na Aplicação** |  |
| **Critério de Êxito** | O login foi realizado com sucesso e o usuário é redirecionado para a página inicial autenticado. |
| **Registro de Evidência** | |

## CT03 – Exportar PDF

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-15 - Relatório de Adesão (PDF): Documento mensal com a percentagem de doses tomadas corretamente para fins médicos. |
| **Descrição do Teste na Aplicação** | Na tela do medico, ao rolar ate o final da pagina encontrara um botão para exportar os dados do paciente em um PDF. Ao clicar o PDF deve ser exportado e salvo no celular. |
| **Critério de Êxito** | O PDF é exportado com os dados corretos do paciente selecionado. |
| **Registro de Evidência** | https://drive.google.com/file/d/1-9fRtT31MUg68Dijj1zY7I3Ui1FEgxFa/view?usp=drive_link |

## CT04 – Alterar o plano premium

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-04 -  Gestão de Múltiplos Cuidadores (Plano Ouro): Permite que vários familiares monitorem o mesmo idoso (ex: filhos e enfermeira). <br> RF-07 -Configuração Remota (Plano Ouro): O cuidador pode adicionar ou alterar medicamentos no telemóvel do idoso à distância. <br> RF-11 Notificação de Incumprimento (Plano Ouro): Alerta enviado ao cuidador se o idoso não confirmar a dose após X minutos. |
| **Descrição do Teste na Aplicação** | Na tela do idoso, o usuario clica na badge "Gratuito", é redirecionado para a pagina de seleção de planos, ao selecionar um plano, deve clicar em aceitar e assim que aceito o app retorna a pagina inicial. |
| **Critério de Êxito** | A badge da pagina inicial do Idoso deve alterar. |
| **Registro de Evidência** | https://drive.google.com/file/d/1YujT67Ee95Y6vaJor0UrccdX48wwWp93/view?usp=sharing |


## Relatório de testes de software

Apresente e discuta detalhadamente os resultados obtidos nos testes realizados, destacando tanto os pontos fortes quanto as fragilidades identificadas na solução. Explique como os aspectos positivos contribuem para o desempenho e a usabilidade do sistema, e como os pontos fracos impactam sua eficácia.

Descreva as principais falhas detectadas durante os testes, fornecendo exemplos concretos e evidências que sustentem essas observações. Explicite os impactos dessas falhas na experiência do usuário, na funcionalidade do sistema e nos objetivos do projeto.

Com base nessas análises, detalhe as estratégias que o grupo pretende adotar para corrigir as deficiências e aprimorar a solução nas próximas iterações. Inclua ações específicas, como ajustes no código, modificações na interface, otimizações de desempenho ou melhorias na acessibilidade e usabilidade.

Por fim, apresente e/ou proponha as melhorias a partir dos testes realizados, destacando os ganhos obtidos e como essas alterações contribuem para a evolução do projeto.

> **Links Úteis**:
> - [Ferramentas de Test para Java Script](https://geekflare.com/javascript-unit-testing/)
