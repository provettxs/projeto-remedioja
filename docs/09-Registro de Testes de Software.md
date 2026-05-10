# Registro de Testes de Software

## CT01 – Cadastrar Usuário

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-01 – Cadastro de usuário permitindo os perfis Idoso, Cuidador e Médico com Nome, E-mail, Telefone e Senha. |
| **Descrição do Teste na Aplicação** | Preencher o formulário de cadastro com dados válidos, selecionar o tipo de perfil desejado (Idoso, Cuidador ou Médico) e acionar o botão "Finalizar Cadastro". |
| **Critério de Êxito** | Cadastro realizado com sucesso e usuário autenticado. |
| **Registro de Evidência** | https://drive.google.com/file/d/16uZEl3SIXSlN_k5zZ9YscrITQ59kdkkb/view?usp=sharing |

## CT02 – Login Usuário

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-16 – Permitir que o usuário faça login na sua conta com e-mail e senha. |
| **Descrição do Teste na Aplicação** | Inserir e-mail e senha previamente cadastrados, acionar o botão "Entrar no App" e verificar o redirecionamento para a tela inicial correspondente ao perfil do usuário (Idoso, Cuidador ou Médico). |
| **Critério de Êxito** | O login foi realizado com sucesso e o usuário é redirecionado para a página inicial autenticado. |
| **Registro de Evidência** | https://drive.google.com/file/d/16q8L6Ys5mBgb-AK_l0aYu-AN0MEGJRii/view?usp=sharing |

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

Os testes realizados nos fluxos de Cadastro (CT01), Login (CT02), Exportação de PDF (CT03) e Alteração de Plano (CT04) demonstraram que as funcionalidades essenciais do RemédioJá estão operacionais e atendem aos critérios de aceitação definidos. Contudo, também revelaram oportunidades de aprimoramento que serão tratadas nas próximas iterações.

**Pontos fortes identificados**  
- O cadastro com três perfis (Idoso, Cuidador e Médico) funcionou de forma fluida, validando corretamente campos obrigatórios e evitando duplicidade de e‑mail. A interface adaptada com botão dinâmico (verde para Idoso, azul para demais) e o modal de seleção de tipo mantiveram a usabilidade prevista para o público‑alvo (fontes ≥18pt, áreas de toque ≥44px).

- O login autenticou usuários com sucesso e redirecionou cada perfil para sua respectiva tela inicial, melhorando a experiência de uso e a separação de responsabilidades. 

- A exportação de PDF (CT03) gerou um documento com os dados corretos do paciente, confirmando a viabilidade do relatório de adesão (RF‑15). 

- A alteração de plano (CT04) respondeu ao toque na badge, permitiu a seleção de um novo plano e atualizou a interface conforme esperado, mostrando a integração entre front‑end e banco de dados para os planos Ouro (RF‑04, RF‑07, RF‑11).

**Fragilidades e falhas detectadas**  
- No cadastro (CT01), embora o requisito RF‑01 mencione “validação por SMS”, a versão atual não inclui essa verificação, o que pode permitir registros com telefones inválidos.  

- No login (CT02), a ausência de um indicador visual de carregamento durante a autenticação deixa o usuário sem feedback imediato, principalmente em redes lentas.  

- Na exportação de PDF (CT03), o processo funcionou apenas em dispositivos com permissão de armazenamento já concedida; em alguns casos, foi necessário conceder a permissão manualmente, o que pode confundir usuários idosos. 

**Impactos na experiência do usuário e nos objetivos do projeto**  
A falta de validação por SMS pode reduzir a confiabilidade dos dados de contato, essencial para o envio de alertas de emergência (SOS). A demora sem feedback no login pode gerar ansiedade em cuidadores que dependem do acesso rápido. A falha de permissão afeta diretamente a acessibilidade e a usabilidade, pontos críticos para o público idoso (RNF01).

**Estratégias de correção e melhorias**  
- **Validação de telefone**: Integrar um serviço de SMS (ex: Twilio) ou, no mínimo, validar formato e enviar código de confirmação local. 

- **Feedback de carregamento**: Adicionar um `ActivityIndicator` no botão de login enquanto a autenticação estiver em andamento.  

- **Permissões e acessibilidade**: Incluir diálogos explicativos antes de solicitar permissões de armazenamento e oferecer atalhos para abrir configurações do sistema. 

- **Acessibilidade contínua**: Revisar contraste de cores e tamanho de toques em todas as novas telas, conforme as diretrizes da WCAG 2.1 AA.

**Conclusão**  
Os resultados obtidos confirmam que o RemédioJá está evoluindo conforme o planejado, com um sistema de autenticação robusto e funcionalidades de gestão de medicamentos já operantes. As fragilidades apontadas são de baixa severidade e estão mapeadas no backlog para correção nas próximas sprints. As melhorias propostas fortalecerão a segurança, a usabilidade e a confiança dos usuários, alinhando o projeto aos objetivos de saúde e bem-estar (ODS 3) por meio de uma solução inclusiva e eficaz.
