# Registro de Testes de Software

## CT01 – Cadastrar Usuário

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-01 – Cadastro de usuário permitindo os perfis Idoso, Cuidador e Médico com Nome, E-mail, Telefone e Senha. |
| **Descrição do Teste na Aplicação** | Preencher o formulário de cadastro com dados válidos, selecionar o tipo de perfil desejado (Idoso, Cuidador ou Médico) e acionar o botão "Finalizar Cadastro". |
| **Critério de Êxito** | Cadastro realizado com sucesso e usuário autenticado. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/aabf9191-3419-4a6b-b6a6-7524b971163f" controls width="100%" preload="metadata"></video> |

---

## CT02 – Login Usuário

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-16 – Permitir que o usuário faça login na sua conta com e-mail e senha. |
| **Descrição do Teste na Aplicação** | Inserir e-mail e senha previamente cadastrados, acionar o botão "Entrar no App" e verificar o redirecionamento para a tela inicial correspondente ao perfil do usuário (Idoso, Cuidador ou Médico). |
| **Critério de Êxito** | O login foi realizado com sucesso e o usuário é redirecionado para a página inicial autenticado. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/79246de3-2de8-4329-8dff-4b492f196a81" controls width="100%" preload="metadata"></video> |

---

## CT03 – Exportar PDF

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-15 - Relatório de Adesão (PDF): Documento mensal com a percentagem de doses tomadas corretamente para fins médicos. |
| **Descrição do Teste na Aplicação** | Na tela do medico, ao rolar ate o final da pagina encontrara um botão para exportar os dados do paciente em um PDF. Ao clicar o PDF deve ser exportado e salvo no celular. |
| **Critério de Êxito** | O PDF é exportado com os dados corretos do paciente selecionado. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/9061b558-f94c-4936-8fde-4d859eb0cf5c" controls width="100%" preload="metadata"></video>  |

---

## CT04 – Alterar o plano premium

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-04 -  Gestão de Múltiplos Cuidadores (Plano Ouro): Permite que vários familiares monitorem o mesmo idoso (ex: filhos e enfermeira). <br> RF-07 -Configuração Remota (Plano Ouro): O cuidador pode adicionar ou alterar medicamentos no telemóvel do idoso à distância. <br> RF-11 Notificação de Incumprimento (Plano Ouro): Alerta enviado ao cuidador se o idoso não confirmar a dose após X minutos. |
| **Descrição do Teste na Aplicação** | Na tela do idoso, o usuario clica na badge "Gratuito", é redirecionado para a pagina de seleção de planos, ao selecionar um plano, deve clicar em aceitar e assim que aceito o app retorna a pagina inicial. |
| **Critério de Êxito** | A badge da pagina inicial do Idoso deve alterar. |
| **Registro de Evidência** |<video src="https://github.com/user-attachments/assets/818152ee-4b40-4213-8ad9-d9573b5c5816" controls width="100%" preload="metadata"></video> |

---

## CT05 – Buscar farmácias próximas via GPS e Overpass API

| Item | Informação |
|---|---|
| **Requisito Associado** | História de Usuário – Mariana (Cuidadora Familiar): Consultar farmácias próximas para repor o estoque de medicamentos de forma rápida e econômica. |
| **Descrição do Teste na Aplicação** | Na tela "Farmácias", o usuário toca em "Ativar GPS", concede permissão de localização e aguarda o carregamento. O app obtém as coordenadas do dispositivo via `expo-location`, realiza uma requisição POST à Overpass API com uma query OverpassQL buscando `amenity=pharmacy` num raio de 5 km, tenta até três servidores mirrors em sequência com timeout de 20 s cada, e exibe os resultados ordenados por distância com badge "OpenStreetMap". Farmácias sem resposta dos três mirrors exibem alerta com opção de "Tentar novamente". |
| **Critério de Êxito** | Banner de GPS muda para "Localização ativa"; filtro "Próximas" é selecionado automaticamente; farmácias OSM aparecem com distância em metros/km, badge azul e sem botões de editar/remover; botão "Rota" abre o aplicativo de mapas externo com as coordenadas corretas. |
| **Registro de Evidência** |[![Preview do vídeo](https://via.placeholder.com/800x450.png?text=Clique+para+assistir)](https://github.com/user-attachments/assets/aa398ec6-14f4-43e5-85ea-1447a571b352)|

---

## CT06 – Cadastrar e favoritar farmácia

| Item | Informação |
|---|---|
| **Requisito Associado** | História de Usuário – Mariana (Cuidadora Familiar): Consultar farmácias próximas para repor o estoque de medicamentos de forma rápida e econômica. |
| **Descrição do Teste na Aplicação** | Na tela "Farmácias", o usuário toca no botão "+" no cabeçalho, preenche o modal com nome, endereço, telefone e horário e toca em "Adicionar Farmácia". O endereço é geocodificado automaticamente via Nominatim (OSM) para que a distância possa ser calculada quando o GPS estiver ativo. Em seguida, o usuário toca no ícone de coração da farmácia cadastrada para favoritá-la e verifica o filtro "Favoritas". |
| **Critério de Êxito** | A farmácia aparece na lista com os dados informados e badge de status aberta/fechada; ao favoritar, o coração fica vermelho; no filtro "Favoritas" a farmácia é listada; ao ativar o GPS, a distância é calculada e exibida. |
| **Registro de Evidência** |<video src="https://github.com/user-attachments/assets/8f69b809-be26-4849-b4e3-b715e5f0c8ea" controls width="100%" preload="metadata"></video>|

---

## CT07 – Visualizar e gerenciar notificações

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-09 – Sistema de Alarmes Críticos. RF-11 – Notificação de Incumprimento. RF-12 – Gestão de Estoque. |
| **Descrição do Teste na Aplicação** | O usuário acessa a tela "Alertas" pela barra de navegação e verifica a listagem de notificações de diferentes tipos (dose, dose perdida, estoque baixo, SOS), cada uma com ícone, cor e tempo relativo. Toca em uma notificação para marcá-la como lida e confirma que o badge na barra de navegação é decrementado. Em seguida, exclui uma notificação e confirma a remoção. |
| **Critério de Êxito** | Notificações exibidas por tipo com visual correto; badge decrementado ao marcar como lida; item removido da lista ao excluir. |
| **Registro de Evidência** |<video src="https://github.com/user-attachments/assets/efa9f757-b14f-4aac-b568-c0c8fbe37bee" controls width="100%" preload="metadata"></video>|

---

## CT08 – Alterar idioma, acessibilidade, QR Code e encerramento de sessão

| Item | Informação |
|---|---|
| **Requisito Associado** | RF-09 – toggles de notificação. RNF-01 – Usabilidade para Idosos (fontes grandes, alto contraste). |
| **Descrição do Teste na Aplicação** | O usuário acessa "Configurações" e altera o idioma para inglês, confirmando que toda a interface (incluindo barra de navegação e textos das telas) é traduzida imediatamente. Depois retorna ao português. Em Acessibilidade, ajusta a fonte para "Extra Grande" e ativa o modo escuro; fecha e reabre o app verificando que as preferências persistem via `AsyncStorage`. Toca em "Sair" e confirma redirecionamento para a tela de login. Na tela "Novo Remédio", aciona o ícone de câmera e escaneia um QR Code ou código de barras de um medicamento, verificando que o campo é preenchido automaticamente. |
| **Critério de Êxito** | Interface traduzida instantaneamente ao trocar idioma; tamanho de fonte e tema escuro persistem após reiniciar o app; botão "Sair" desloga o usuário e redireciona para o login; QR Code lê e preenche o campo do remédio corretamente. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/2c12f598-12ed-4847-91a8-dfaa4659632b" controls width="100%" preload="metadata"></video> |

---

## CT09 – Acionamento do Botão SOS

| Item | Informação |
| --- | --- |
| **Requisito Associado** | RF-13 – Botão SOS: Botão de pânico que liga para o cuidador e envia a localização GPS atualizada. |
| **Descrição do Teste na Aplicação** | Na tela principal do Idoso, o usuário pressiona o botão "SOS". O sistema captura as coordenadas geográficas via `expo-location` e aciona o discador padrão do sistema operacional com o número de emergência do cuidador vinculado. |
| **Critério de Êxito** | O discador é aberto com o número correto e a localização é processada sem travamentos na interface. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/61ae03b7-b029-446a-a738-60e3a32ee273" controls width="100%" preload="metadata"></video> |

---

## CT10 – Cadastro de Medicamento via IA (OCR)

| Item | Informação |
| --- | --- |
| **Requisito Associado** | RF-05 – Escaneamento de Receita (IA/OCR): Extração automática do nome do remédio, dose e horários a partir de uma foto da receita. |
| **Descrição do Teste na Aplicação** | Na tela "Novo Remédio", o usuário aciona a câmera, captura a imagem de uma receita médica impressa e aguarda o processamento. O sistema envia a imagem para a API de visão computacional e preenche os campos do formulário com os dados extraídos. |
| **Critério de Êxito** | Os campos "Nome" e "Dosagem" são preenchidos automaticamente com base no texto lido na imagem. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/2bbbabc1-282c-4516-ae62-422aa7806292" controls width="100%" preload="metadata"></video> |

---

## CT11 – Confirmação de Ingestão e Persistência SQLite

| Item | Informação |
| --- | --- |
| **Requisito Associado** | RF-10 – Confirmação de Ingestão: Botão proeminente para registrar que o medicamento foi tomado. <br> RNF-02 – Funcionamento Offline. |
| **Descrição do Teste na Aplicação** | Na listagem da Tela Idoso, o usuário clica no botão de confirmação de uma dose pendente. Após a alteração visual, o aplicativo é encerrado e reaberto para validar se o estado da dose foi mantido no banco de dados local. |
| **Critério de Êxito** | A dose é marcada como concluída e o dado persiste corretamente no banco SQLite após a reinicialização. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/feecf131-ba6c-4242-93e8-77c23e5b56bf" controls width="100%" preload="metadata"></video> |

---

## CT12 – Edição de Perfil e Persistência de Foto

| Item | Informação |
| --- | --- |
| **Requisito Associado** | RF-01 – Cadastro/Edição de usuário com Nome, Telefone e Foto de Perfil. |
| **Descrição do Teste na Aplicação** | O usuário acessa a tela "Editar Perfil", altera a foto através da galeria e atualiza o telefone. Após salvar, o usuário realiza o logout e um novo login para verificar se os dados e a imagem foram recuperados corretamente. |
| **Critério de Êxito** | Os dados e o caminho da imagem de perfil são recuperados com sucesso do SQLite/AsyncStorage após nova autenticação. |
| **Registro de Evidência** | <video src="https://github.com/user-attachments/assets/efa9f757-b14f-4aac-b568-c0c8fbe37bee" controls width="100%" preload="metadata"></video> |

---

## Relatório de testes de software

**Pontos fortes identificados**  
- O cadastro com três perfis (Idoso, Cuidador e Médico) funcionou de forma fluida, validando corretamente campos obrigatórios e evitando duplicidade de e‑mail. A interface adaptada com botão dinâmico (verde para Idoso, azul para demais) e o modal de seleção de tipo mantiveram a usabilidade prevista para o público‑alvo (fontes ≥18pt, áreas de toque ≥44px).

- O login autenticou usuários com sucesso e redirecionou cada perfil para sua respectiva tela inicial, melhorando a experiência de uso e a separação de responsabilidades. 

- A exportação de PDF (CT03) gerou um documento com os dados corretos do paciente, confirmando a viabilidade do relatório de adesão (RF‑15). 

- A alteração de plano (CT04) respondeu ao toque na badge, permitiu a seleção de um novo plano e atualizou a interface conforme esperado, mostrando a integração entre front‑end e banco de dados para os planos Ouro (RF‑04, RF‑07, RF‑11).

- A busca de farmácias próximas (CT05) integrou com sucesso a Overpass API (OpenStreetMap), exibindo estabelecimentos reais com distância calculada via fórmula de Haversine. O mecanismo de três mirrors garantiu resiliência a falhas pontuais do servidor principal.

- O cadastro e favorito de farmácias (CT06) funciona de ponta a ponta com geocodificação automática via Nominatim, permitindo calcular a distância assim que o GPS é ativado.

- As configurações de idioma, acessibilidade e tema (CT08) respondem em tempo real e persistem corretamente entre sessões. O leitor de QR Code integra-se ao formulário de novo remédio sem travamentos.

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
