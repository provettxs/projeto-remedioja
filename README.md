[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=22921841)
# RemédioJá

`ADS`

`Projeto: Desenvolvimento de uma Aplicação Móvel em um Ambiente de Negócio - Turma 05`

`Eixo 3 - Terceiro Semestre`

O RemédioJá é um aplicativo assistente de medicamentos para idosos, que tem por sua principal funcionalidade ajudar pessoas com mais idade a lembrarem de usarem suas medicações de forma simples e acessível. O app conta com uma funcionalidade de foto da receita que identifica os medicamentos e organiza lembretes automáticos com alarmes nos horários corretos, mostrando qual remédio deve ser tomado em cada horario. Com interface adaptada para idosos e possibilidade de acompanhamento por medicos e familiares, ele funciona como um despertador inteligente que traz mais segurança e autonomia ao tratamento.

## Integrantes

* Enzo Moreira Provetti
* Gabriel Domingues Monteiro
* Higor Henrique Pereira Zanhe
* Leandro Amelio da Silva
* Lucas Puerta Ferreira

## Orientador

* Wesley Dias Maciel

## Instruções de utilização

Siga estes passos mínimos para executar o projeto em desenvolvimento:

Pré-requisitos
- Node.js (>=18) e npm ou yarn
- Expo CLI (opcional): npm install -g expo-cli
- Android Studio (emulador) ou dispositivo físico com Expo Go para Android/iOS

Instalação
1. Abra um terminal na raiz do repositório:
   git clone <repo> && cd pmv-ads-2026-1-e3-proj-mov-t5-remedioja
2. Instale dependências:
   npm install

Executando em desenvolvimento
- Iniciar o Metro/Expo:
  npm run start
- Emular no Android:
  npm run android    (equivale a: expo run:android)
- Emular no iOS (macOS):
  npm run ios
- Executar na web:
  npm run web

Configuração mínima de serviços externos
- Firebase: crie um projeto no Firebase, adicione um app Android com o package name `com.remedioja.app` e faça o download do `google-services.json`. Coloque esse arquivo na raiz do projeto (o app.json já referencia `./google-services.json`).
- Variáveis sensíveis: crie um arquivo `.env` local com chaves (OCR, Firebase) e não commite. Exemplo mínimo:
  FIREBASE_API_KEY=seu_api_key
  FIREBASE_PROJECT_ID=seu_project_id
  OCR_API_KEY=sua_chave_ocr

Avisos rápidos
- Não comitar `google-services.json` nem arquivos com chaves. Adicione-os ao `.gitignore`.
- Se encontrar erros com bibliotecas nativas, rode `npx jetify` e reinicie o Metro.

Como testar funcionalidades principais (sugestão rápida para gravação de demo)
1. Login/Cadastro → abrir perfil
2. Tela principal (TelaIdoso) → ver calendário e lista de remédios
3. Adicionar remédio (Digitar / Scan)
4. Marcar como tomado → verificar notificação ao cuidador (Firebase)
5. Testar alarme: abra `app/alarme.tsx` para mostrar tela de alarme
6. Exportar banco: use opção de compartilhar DB na TelaIdoso

Documentação
- Veja a pasta `docs/` para especificações, testes e interface.

# Documentação

<ol>
<li><a href="docs/01-Documentação de Contexto.md"> Documentação de Contexto</a></li>
<li><a href="docs/02-Especificação do Projeto.md"> Especificação do Projeto</a></li>
<li><a href="docs/03-Metodologia.md"> Metodologia</a></li>
<li><a href="docs/04-Projeto de Interface.md"> Projeto de Interface</a></li>
<li><a href="docs/05-Arquitetura da Solução.md"> Arquitetura da Solução</a></li>
<li><a href="docs/06-Template Padrão da Aplicação.md"> Template Padrão da Aplicação</a></li>
<li><a href="docs/07-Programação de Funcionalidades.md"> Programação de Funcionalidades</a></li>
<li><a href="docs/08-Plano de Testes de Software.md"> Plano de Testes de Software</a></li>
<li><a href="docs/09-Registro de Testes de Software.md"> Registro de Testes de Software</a></li>
<li><a href="docs/10-Plano de Testes de Usabilidade.md"> Plano de Testes de Usabilidade</a></li>
<li><a href="docs/11-Registro de Testes de Usabilidade.md"> Registro de Testes de Usabilidade</a></li>
<li><a href="docs/12-Apresentação do Projeto.md"> Apresentação do Projeto</a></li>
<li><a href="docs/13-Referências.md"> Referências</a></li>
</ol>

# Código

<li><a href="src/README.md"> Código Fonte</a></li>

# Apresentação

<li><a href="presentation/README.md"> Apresentação da solução</a></li>
