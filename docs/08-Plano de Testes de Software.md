# Plano de Testes de Software

<span style="color:red">Pré-requisitos: <a href="2-Especificação do Projeto.md"> Especificação do Projeto</a></span>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>

---

| **Caso de Teste** 	| **CT01 – Cadastrar usuário** |
|:---:	|:---:	|
| Requisito Associado | RF-01 - Cadastro Simplificado do Idoso: Registo apenas com Nome, Telefone (validação por SMS) e foto de perfil. |
| Objetivo do Teste 	| Verificar se o usuário consegue se cadastrar na aplicação. |
| Passos 	| - Acessar o aplicativo <br> - Clicar no botão "Cadastre-se" <br> - Preencher os campos obrigatórios (nome, e-mail, senha) <br> - Clicar em "Registrar" |
| Critério de Êxito | - O cadastro foi realizado com sucesso. |

---
| **Caso de Teste** 	| **CT02 – Efetuar logim** |
|:---:	|:---:	|
| Requisito Associado | RF-16 - Permitir que o usuario faça login na sua conta com email e senha. |
| Objetivo do Teste 	| Verificar se o usuário consegue fazer login na aplicação. |
| Passos 	| - Clicar no botão "Faça Login" <br> - Preencher os campos obrigatórios (e-mail, senha) <br> - Clicar em "ENTRAR NO APP" |
| Critério de Êxito | - O login foi realizado com sucesso e o usuário é redirecionado para a página inicial autenticado. |

 ---
| **Caso de Teste** 	| **CT03 – Exportar PDF Tela Medico** |
|:---:	|:---:	|
| Requisito Associado | RF-15 -  Relatório de Adesão (PDF): Documento mensal com a percentagem de doses tomadas corretamente para fins médicos. |
| Objetivo do Teste 	| Verificar se o PDF é exportado com os dados do paciente. |
| Passos 	| - Clicar no botão "Gerar Relatorio PDF" <br> - Salvar no dispositivo <br> - Abrir o PDF salvo |
| Critério de Êxito | - O PDF é exportado com os dados corretos do paciente selecionado. |

 ---
| **Caso de Teste** 	| **CT04 – Selecionar um Plano** |
|:---:	|:---:	|
| Requisito Associado | RF-04 -  Gestão de Múltiplos Cuidadores (Plano Ouro): Permite que vários familiares monitorem o mesmo idoso (ex: filhos e enfermeira). <br> RF-07 -Configuração Remota (Plano Ouro): O cuidador pode adicionar ou alterar medicamentos no telemóvel do idoso à distância. <br> RF-11 Notificação de Incumprimento (Plano Ouro): Alerta enviado ao cuidador se o idoso não confirmar a dose após X minutos.|
| Objetivo do Teste 	| Verificar se a seleção de planos esta funcional. |
| Passos 	| - Clicar no botão "Gratuito" na pagina do Idoso <br> - Selecionar um plano premium |
| Critério de Êxito | - A badge na pagina inicial do idoso alterar conforme o plano selecionado. |

 ---
| **Caso de Teste** 	| **CT05 – Buscar farmácias próximas via GPS e Overpass API** |
|:---:	|:---:	|
| Requisito Associado | História de Usuário – Mariana (Cuidadora Familiar): Consultar farmácias próximas para repor o estoque de medicamentos de forma rápida e econômica. |
| Objetivo do Teste 	| Verificar se, ao ativar o GPS, o app obtém a localização do dispositivo, consulta a Overpass API (OpenStreetMap) e exibe farmácias reais num raio de 5 km ordenadas por distância, distinguindo-as das cadastradas localmente pelo badge "OpenStreetMap". |
| Passos 	| - Acessar a tela "Farmácias" <br> - Verificar que o banner de GPS está inativo <br> - Tocar no botão "Ativar GPS" <br> - Conceder permissão de localização quando solicitado <br> - Aguardar o indicador de carregamento desaparecer <br> - Confirmar que o filtro "Próximas" foi selecionado automaticamente <br> - Verificar os cards exibidos, suas distâncias e badges <br> - Tocar em "Rota" em uma farmácia para abrir o mapa externo <br> - Tocar em "Desativar" e confirmar que a lista retorna ao filtro "Todas" |
| Critério de Êxito | - A localização é obtida e o banner mostra "Localização ativa"; o filtro "Próximas" aparece e é selecionado automaticamente; farmácias reais do OSM são exibidas com badge azul "OpenStreetMap", distância em metros/km e ordenadas da mais próxima para a mais distante; ao tocar em "Rota" o Google Maps ou similar é aberto; ao desativar, a lista volta ao estado anterior sem farmácias OSM. |

 ---
| **Caso de Teste** 	| **CT06 – Cadastrar e favoritar farmácia** |
|:---:	|:---:	|
| Requisito Associado | História de Usuário – Mariana (Cuidadora Familiar): Consultar farmácias próximas para repor o estoque de medicamentos de forma rápida e econômica. |
| Objetivo do Teste 	| Verificar se o usuário consegue cadastrar uma nova farmácia manualmente e marcá-la como favorita. |
| Passos 	| - Na tela "Farmácias", tocar no botão "+" no cabeçalho <br> - Preencher nome, endereço, telefone e horário no modal <br> - Tocar em "Adicionar Farmácia" <br> - Confirmar que a farmácia aparece na lista do filtro "Todas" <br> - Tocar no ícone de coração para favoritar a farmácia <br> - Selecionar o filtro "Favoritas" e verificar que ela aparece |
| Critério de Êxito | - A farmácia cadastrada aparece na lista com os dados informados; ao marcar como favorita, o ícone de coração fica preenchido em vermelho; ao aplicar o filtro "Favoritas", a farmácia é listada. |

 ---
| **Caso de Teste** 	| **CT07 – Visualizar e gerenciar notificações** |
|:---:	|:---:	|
| Requisito Associado | RF-09 - Sistema de Alarmes Críticos: avisos sonoros e visuais persistentes. <br> RF-11 - Notificação de Incumprimento: alerta ao cuidador se o idoso não confirmar a dose. <br> RF-12 - Gestão de Estoque: aviso automático quando o medicamento estiver prestes a acabar. |
| Objetivo do Teste 	| Verificar se as notificações são exibidas corretamente por tipo, se o badge de não lidas é atualizado e se as ações de marcar como lida e excluir funcionam. |
| Passos 	| - Acessar a tela "Alertas" pela barra de navegação <br> - Verificar que notificações de diferentes tipos (dose, dose perdida, estoque, SOS) são listadas com ícone e cor corretos <br> - Verificar que o badge na barra de navegação reflete a contagem de não lidas <br> - Tocar em uma notificação não lida e marcar como lida <br> - Confirmar que o badge é decrementado <br> - Tocar no ícone de lixeira de uma notificação <br> - Confirmar que o item é removido da lista |
| Critério de Êxito | - As notificações aparecem filtradas por tipo; ao marcar como lida, o badge na barra de navegação é decrementado; ao excluir, o item é removido da lista. |

 ---
| **Caso de Teste** 	| **CT08 – Alterar idioma e acessibilidade nas configurações** |
|:---:	|:---:	|
| Requisito Associado | RF-09 - Sistema de Alarmes Críticos: toggle para ativar/desativar alertas de dose. <br> RNF-01 - Usabilidade para Idosos: fontes grandes e alto contraste. |
| Objetivo do Teste 	| Verificar se a troca de idioma, o ajuste de tamanho de fonte e a alternância de tema claro/escuro funcionam corretamente e persistem após fechar a tela. Verificar também que o botão de encerrar sessão redireciona para o login e que o leitor de QR Code na tela de novo remédio está funcional. |
| Passos 	| - Acessar "Configurações" <br> - Na seção Idioma, selecionar "English" e verificar que toda a interface é traduzida imediatamente <br> - Selecionar "Español" e confirmar a tradução <br> - Retornar ao Português <br> - Na seção Acessibilidade, ajustar o tamanho da fonte para "Extra Grande" e verificar aumento dos textos em tempo real <br> - Ativar o modo escuro e confirmar que o tema muda em toda a interface <br> - Fechar e reabrir o app e verificar que fonte e tema persistem <br> - Tocar em "Sair" e confirmar que o usuário é redirecionado para a tela de login <br> - Na tela "Novo Remédio", tocar no ícone de câmera/QR e escanear um código de barras ou QR Code de medicamento |
| Critério de Êxito | - Ao selecionar um idioma, todos os textos do app são traduzidos; ao alterar o tamanho da fonte ou o tema, a mudança é aplicada imediatamente e mantida ao reabrir o app; ao tocar em "Sair", o usuário é deslogado e redirecionado para a tela de login; o QR Code lê e preenche o campo do remédio corretamente. |
