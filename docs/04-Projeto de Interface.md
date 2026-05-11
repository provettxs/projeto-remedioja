# Projeto de Interface

O projeto de interface do **RemédioJá** foi concebido sob a ótica do **Design Inclusivo**, priorizando a redução da carga cognitiva para os usuários idosos e a agilidade na leitura de dados para cuidadores e médicos.

A paleta de cores foi reestruturada para garantir legibilidade e feedback imediato. O plano de fundo da aplicação utiliza o tom **#dadde0 (Cinza claro)**, proporcionando uma base neutra que reduz o ofuscamento visual, enquanto os textos e botões principais utilizam a cor **#004080 (Azul escuro)** para assegurar um alto índice de contraste, atendendo ao **RNF01**. Para facilitar a navegação das personas Marlene e Valdir, o sistema adota cores universais para estados de ação: **#3eed47 (Verde vibrante)** para confirmações de sucesso, **#f5fc19 (Amarelo vibrante)** para avisos e **#fc1919 (Vermelho vibrante)** para funções de erro ou cancelamento. A tipografia mantém o tamanho mínimo de **18pt** e as áreas de interação respeitam o padrão de acessibilidade de no mínimo **44x44px**, garantindo a operabilidade para usuários com baixa destreza motora. As telas são desenvolvidas em **React Native**, assegurando a consistência visual e funcional entre plataformas Android e iOS **(RE01)**.

<sub><em>Referências: REACT NATIVE; FIGMA; CANVA.</em></sub>

- **Logo do aplicativo RemédioJá:**

<div align="left">
  <img src="img/logo-remedioja.png" alt="Logo principal aplicativo" width="200" height="200" style="object-fit: cover;">
</div>

- **Paleta de Cores - Cinza Claro (#dadde0):**

![Exemplo de Paleta](img/paleta-cinzaclaro.png)

- **Paleta de Cores - Azul Escuro (#004080):**

![Exemplo de Paleta](img/paleta-azulescuro.png)

- **Paleta de Cores - Verde (#3eed47):**

![Exemplo de Paleta](img/paleta-verde.png)

- **Paleta de Cores - Amarelo (#f5fc19):**

![Exemplo de Paleta](img/paleta-amarelo.png)

- **Paleta de Cores - Vermelho (#fc1919):**

![Exemplo de Paleta](img/paleta-vermelho.png)

<sub><em>Referência: CANVA (elaboração das paletas).</em></sub>

## Diagrama de Fluxo

- **Fluxo 1: Recebimento e Confirmação de Dose**

Este fluxo ilustra a jornada da Dona Marlene desde o disparo do alarme até o feedback enviado à sua filha, Mariana.

<div align="left">
  <img src="img/fluxo1-user-doses.png" alt="Exemplo de Diagrama de Fluxo">
</div>

- **Fluxo 2: Vinculação de Contas (Idoso + Cuidador)**

Este fluxo detalha como a Mariana (Cuidadora) conecta seu perfil ao do Sr. Valdir (Idoso) utilizando o QR Code (RF-03).

<div align="left">
  <img src="img/fluxo2-vincular-contas.png" alt="Exemplo de Diagrama de Fluxo">
</div>

<sub><em>Referência: LUCIDCHART (diagramação).</em></sub>

## Wireframes

Para a tela inicial do aplicativo **RemédioJá**, desenvolvemos um wireframe de alta fidelidade que representa a visão do usuário idoso após o login. A interface prioriza a usabilidade para a terceira idade, aplicando fonte mínima de **18pt**, botões com área de clique superior a **44x44px** e uma paleta de alto contraste (**azul escuro** sobre fundo **cinza claro**, com **verde** para **confirmações** e **vermelho** para **ações críticas**). O layout exibe de forma clara o **plano diário de medicamentos**, destacando **horários**, **dosagens**, **alerta de estoque baixo** e **botões de confirmação (“Tomei”)**, além de duas ações principais: **adicionar novo remédio** e **acionar** o **pedido de ajuda emergencial**. O wireframe também contempla elementos de monitoramento familiar, como o **alerta de bateria baixa**, alinhando-se aos requisitos funcionais e de acessibilidade definidos no projeto.

![Exemplo de Wireframe](img/wireframe-prototipagem.png)

<sub><em>Referência: FIGMA (prototipação).</em></sub>
