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


#### Artefatos da funcionalidade

- telaIdoso.tsx

#### Responsável

Leandro Amélio 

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
