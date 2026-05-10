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

