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
