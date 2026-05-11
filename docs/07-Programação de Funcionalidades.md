# Programação de Funcionalidades

<span style="color:red">Pré-requisitos: <a href="2-Especificação do Projeto.md"> Especificação do Projeto</a></span>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>, <a href="4-Metodologia.md"> Metodologia</a>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>, <a href="5-Arquitetura da Solução.md"> Arquitetura da Solução</a>

### Tela de Cadastro

As estruturas de dados foram baseadas em TypeScript.

Exemplo da tela de cadastro: 

<figure> 
  <img src="./img/cadastro.jpg">
</figure> 

#### Requisito atendido

| RF-01 & RF-02 | Deve permitir ao usuário registrar-se na aplicação.


#### Artefatos da funcionalidade

- cadastro.tsx

#### Responsável

Enzo Moreira

---
### Tela de Login

As estruturas de dados foram baseadas em TypeScript.

Exemplo da tela de Login: 

<figure> 
  <img src="./img/login.jpg">
</figure> 

#### Requisito atendido

| RF-16 | Deve permitir ao usuário fazer o login na aplicação.


#### Artefatos da funcionalidade

- login.tsx

#### Responsável

Enzo Moreira

---
### Tela de Planos

As estruturas de dados foram baseadas em TypeScript.

Exemplo da tela de Planos: 

<figure> 
  <img src="./img/planos.jpg">
</figure> 

#### Requisito atendido

| RF-04 | Gestão de Múltiplos Cuidadores (Plano Ouro): Permite que vários familiares monitorem o mesmo idoso (ex: filhos e enfermeira).

| RF-07 | Configuração Remota (Plano Ouro): O cuidador pode adicionar ou alterar medicamentos no telemóvel do idoso à distância.

| RF-11 | Notificação de Incumprimento (Plano Ouro): Alerta enviado ao cuidador se o idoso não confirmar a dose após X minutos.

#### Artefatos da funcionalidade

- TelaPlanos.tsx
- plano_db.ts

#### Responsável

Lucas Puerta Ferreira

---
### Botão SOS

As estruturas de dados foram baseadas em TypeScript.

Exemplo do Botão SOS 

<figure> 
  <img src="./img/botaosos.jpg">
</figure> 

#### Requisito atendido

| RF-13 | Botão SOS: Botão de pânico que liga para o cuidador e envia a localização GPS atualizada.

Tela Inicial do Idoso (Dashboard)
As estruturas de dados foram baseadas em TypeScript e consumo de banco de dados local.

Exemplo da Tela do Idoso:

<img width="720" height="1600" alt="TelaIdoso" src="https://github.com/user-attachments/assets/18b52130-ede7-4c5e-a95c-b65ca920d6b9" />


Requisito atendido
| RF-09 | Sistema de Alarmes Críticos: Exibição visual dos medicamentos agendados para o dia.
| RF-10 | Confirmação de Ingestão: Botão proeminente para registrar que o medicamento foi tomado.

Artefatos da funcionalidade

- telaIdoso.tsx

- databaseService.ts


## Tela de Adicionar Medicamento (Manual e IA/OCR)
Implementação de entrada de dados híbrida, permitindo o cadastro manual ou a extração automática de dados via Visão Computacional.

Exemplo da tela de Adicionar Medicamento:

<img width="720" height="1600" alt="novo-remedio" src="https://github.com/user-attachments/assets/ba43f171-33af-45e6-a73f-9f4c3418037a" />

<img width="1080" height="2400" alt="OCR" src="https://github.com/user-attachments/assets/eac0da03-d412-4086-8c1d-31a3322f895b" />

<img width="720" height="1600" alt="scan(OCR)" src="https://github.com/user-attachments/assets/4c9e9e2d-c0a9-4f7c-baca-f3132f805f75" />

<img width="720" height="1600" alt="image" src="https://github.com/user-attachments/assets/60940ba2-d681-44c1-a1c5-aa613ed447bd" />



Requisito atendido
| RF-05 | Escaneamento de Receita (IA/OCR): Extração automática do nome, dose e horários a partir de foto da receita.
| RF-06 | Agendamento Manual Assistido: Interface simplificada para inserção de dados via teclado.
| RF-08 | Validação de Dados: Tela de revisão dos dados extraídos pela IA ou digitados manualmente.

Artefatos da funcionalidade

scan.tsx (Integração com API externa)

novo-remedio.tsx

#### Responsável

Leandro Amélio da Silva

---

### Botão Exportar PDF

As estruturas de dados foram baseadas em TypeScript.

Exemplo do Botão Exportar PDF

<figure> 
  <img src="./img/pdf.jpg">
</figure> 

#### Requisito atendido

| RF-15 | - Relatório de Adesão (PDF): Documento mensal com a percentagem de doses tomadas corretamente para fins médicos.


#### Artefatos da funcionalidade

- telaMedico.tsx

#### Responsável

Lucas Puerta Ferreira

---

### Tela de Farmácias

As estruturas de dados foram baseadas em TypeScript.

A tela de farmácias permite ao usuário consultar, cadastrar, editar e excluir farmácias armazenadas localmente no dispositivo. O usuário pode ativar o GPS para ordenar os resultados por distância e visualizar quais estabelecimentos estão abertos no momento. São oferecidos filtros por categoria: **Todas**, **Parceiras**, **Favoritas** e **Próximas**. Cada farmácia pode ser marcada como favorita, contatada por ligação telefônica diretamente do aplicativo ou ter sua rota aberta no mapa. O cadastro e a edição são realizados por meio de um modal com campos de nome, endereço, telefone, horário de funcionamento e especialidade.

Ao ativar a localização, o filtro **Próximas** consulta automaticamente a **Overpass API (OpenStreetMap)** em tempo real para exibir farmácias reais num raio de 5 km do usuário, ordenadas por distância. Os dados retornados incluem nome, endereço, telefone (quando disponível no OSM) e horário de funcionamento. Para garantir disponibilidade, a busca tenta três servidores Overpass em sequência (`overpass-api.de`, `overpass.kumi.systems`, `maps.mail.ru`), cada um com timeout de 20 s. As farmácias do OSM são distinguidas das cadastradas localmente por um badge azul "OpenStreetMap" e não permitem edição ou exclusão. Enquanto a busca remota está em andamento, um indicador de carregamento é exibido no filtro **Próximas**.

O endereço de farmácias cadastradas manualmente sem coordenadas é **geocodificado automaticamente** via Nominatim (OSM) quando o GPS está ativo, permitindo o cálculo de distância.

Exemplo da tela de Farmácias:
<img width="1080" height="2340" alt="farmacia" src="https://github.com/user-attachments/assets/9c0476c6-3ed3-40c8-9d04-c927d17dd107" />



#### Requisito atendido

| História de Usuário – Mariana (Cuidadora Familiar) | Consultar farmácias próximas e preços para repor o estoque de medicamentos de forma rápida e econômica. |

| RF-12 | Gestão de Estoque: a tela de farmácias apoia a reposição de medicamentos ao facilitar a localização de estabelecimentos próximos quando o estoque está baixo. |

#### Artefatos da funcionalidade

- `app/farmacias.tsx`
- `src/RemedioJa/database/farmacia_db.ts`
- `src/RemedioJa/services/geolocation.ts`

#### APIs externas utilizadas

| API | Finalidade | URL base |
|---|---|---|
| Overpass API (OSM) | Busca de farmácias reais próximas por geolocalização | `https://overpass-api.de/api/interpreter` |
| Nominatim (OSM) | Geocodificação de endereços para obtenção de coordenadas | `https://nominatim.openstreetmap.org/search` |

#### Responsável

Higor Zanhe

---

### Tela de Notificações

As estruturas de dados foram baseadas em TypeScript.

A tela de notificações centraliza todos os alertas gerados pelo sistema, incluindo alertas de dose, doses perdidas, estoque baixo e eventos SOS. O usuário pode filtrar as notificações por tipo, marcar itens individuais ou todos como lidos e excluir notificações. Cada item exibe ícone e cor de acordo com o tipo, além do tempo relativo desde o evento (ex.: "há 5 min", "há 2 h"). A contagem de não lidas é refletida na barra de navegação inferior por meio de um badge em tempo real. A tela recarrega automaticamente ao receber o foco, garantindo que novos alertas sejam exibidos sem necessidade de reiniciar o aplicativo.

Exemplo da tela de Notificações:


<img width="1080" height="2340" alt="notificacoes" src="https://github.com/user-attachments/assets/f7bae111-1a09-4036-be90-ae82bd4a121e" />


#### Requisito atendido

| RF-09 | Sistema de Alarmes Críticos: avisos persistentes de dose, dose perdida e SOS são registrados e exibidos na tela de notificações. |

| RF-11 | Notificação de Incumprimento: doses não confirmadas geram alertas do tipo DOSE_PERDIDA visíveis nesta tela. |

| RF-12 | Gestão de Estoque: alertas de estoque baixo são registrados com tipo ESTOQUE_BAIXO e exibidos com destaque visual. |

#### Artefatos da funcionalidade

- `app/notificacoes.tsx`
- `src/RemedioJa/database/notificacao_db.ts`
- `src/RemedioJa/services/notificacaoNativa.ts`
- `src/RemedioJa/services/monitorRemedios.ts`
- `src/RemedioJa/types/Notificacao.ts`

#### Responsável

Higor Zanhe

---

### Tela de Configurações

As estruturas de dados foram baseadas em TypeScript.

A tela de configurações reúne as preferências do usuário em seções organizadas. Na seção de **Acessibilidade**, o usuário pode ajustar o tamanho da fonte entre quatro opções (Pequena, Média, Grande e Extra Grande) e alternar entre o tema claro e escuro. Na seção de **Idioma**, o app detecta automaticamente o idioma do dispositivo e permite que o usuário selecione manualmente entre Português, Inglês e Espanhol, com a preferência salva localmente. Na seção de **Notificações**, há toggles para ativar ou desativar os alertas de dose e os alertas de estoque baixo, com verificação de permissão do sistema operacional. Na seção de **Segurança**, é possível ativar a autenticação biométrica. O menu também apresenta acesso ao plano atual do usuário, FAQ, política de privacidade e opção de encerrar sessão.

Exemplo da tela de Configurações:



<img width="1080" height="2340" alt="not1" src="https://github.com/user-attachments/assets/cab7ee41-a406-4198-a2ab-a4f3f4b9ca41" />
<img width="1080" height="2340" alt="not2" src="https://github.com/user-attachments/assets/8971b697-0663-4b92-87bd-8e187b5972ed" />
<img width="1080" height="2340" alt="not3" src="https://github.com/user-attachments/assets/da82d00f-a4eb-4ad3-8874-64a0bea8acc9" />

#### Requisito atendido

| RF-09 | Sistema de Alarmes Críticos: os toggles de notificação permitem que o usuário ative ou desative os alertas de dose e estoque. |

| RNF-01 | Usabilidade para Idosos: o ajuste de tamanho de fonte e de tema de alto contraste atendem às necessidades de acessibilidade do público-alvo. |

#### Artefatos da funcionalidade

- `app/configuracoes.tsx`
- `src/RemedioJa/contexts/TemaContext.tsx`
- `src/RemedioJa/i18n/index.ts`
- `src/RemedioJa/locales/pt.json`, `en.json`, `es.json`
- `src/RemedioJa/services/monitorRemedios.ts`
- `src/RemedioJa/services/notificacaoNativa.ts`

#### Responsável

Higor Zanhe

---
