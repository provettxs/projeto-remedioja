# Template Padrão da Aplicação

O RemédioJá utiliza um modelo de design centrado no usuário (User-Centered Design), focado especificamente nas limitações motoras e visuais da terceira idade. Este template garante que a experiência de uso seja previsível, segura e eficiente em todas as telas da aplicação.

<sub><em>Referências: REACT NATIVE; FIGMA.</em></sub>

## 1. Identidade Visual e Iconografia
A identidade visual foi projetada para transmitir sobriedade e urgência controlada.

- Paleta de Cores:

  - Azul Saúde (#004080): Utilizado para a marca, títulos e botões secundários, transmitindo confiança e calma.

  - Verde Confirmação (#28A745): Cor exclusiva para o botão "MARCAR COMO TOMADO", indicando sucesso e segurança.

  - Amarelo Alerta (#FFEB3B): Utilizado para estados de atenção, como bateria baixa ou estoque acabando.

  - Vermelho Emergência (#FF3B30): Reservado estritamente para o botão "PEDIR AJUDA (EMERGÊNCIA)".

- Iconografia:

   - Utilizamos ícones do tipo Filled (Preenchidos) para maior peso visual. Todo ícone é acompanhado de um rótulo textual para evitar ambiguidades (ex: ícone de "+" ao lado de "ADICIONAR NOVO REMÉDIO").

<sub><em>Referência: CANVA (paletas e identidade visual).</em></sub>

## 2. Layout e Estrutura de Páginas
  - Seguindo os princípios de Layout Líquido e Responsividade, o template padrão divide a tela em três zonas de interação:

  - Zona de Identificação (Topo): Exibe o perfil do usuário ativo e o status do sistema (como o nível de bateria do idoso, atendendo ao RF-14).

  - Zona de Conteúdo (Centro): Utiliza um sistema de Cards Brancos Elevados para separar visualmente cada medicamento. Isso facilita o foco do idoso em uma tarefa por vez.

  - Zona de Ação (Rodapé): Botões fixos na base da tela, garantindo que as ações mais importantes (Adicionar Remédio ou Pedir Ajuda) estejam sempre ao alcance do polegar.

## 3. Implementação Técnica (React Native)
O template base foi codificado utilizando Flexbox para garantir que a interface se adapte a diferentes tamanhos de tela sem quebrar o layout. Abaixo, o padrão de estilização utilizado na WelcomeScreen e replicado no Dashboard:


  ## JavaScript
- Exemplo de padrão de botões e cards (Estilização Global)


const styles = StyleSheet.create({<br>
  card: {<br>
    backgroundColor: "#FFF",<br>
    borderRadius: 20,<br>
    padding: 25,<br>
    elevation: 3, // Destaque visual no Android<br>
    marginBottom: 20,<br>
  },<br>
  
  primaryButton: {<br>
    backgroundColor: "#28A745", // Verde para ação positiva<br>
    paddingVertical: 18,<br>
    borderRadius: 15,<br>
    alignItems: "center",<br>
    minHeight: 60, // Acessibilidade: área de toque expandida<br>
  },<br>
  
  emergencyButton: {<br>
    backgroundColor: "#FF3B30",<br>
    marginTop: 10,<br>
    paddingVertical: 18,<br>
    borderRadius: 15,<br>
  }<br>
});<br>

<sub><em>Referência: REACT NATIVE.</em></sub>

## 4. Protótipo de Alta Fidelidade

  Abaixo, a visualização final do template aplicado ao dashboard diário do paciente. Note a aplicação do calendário semanal simplificado e os alertas de estoque integrados ao card do medicamento.

![WhatsApp Image 2026-04-03 at 00 37 58](https://github.com/user-attachments/assets/c4bd6fbc-f512-4102-a23a-bc8745468fd7)

<sub><em>Referência: FIGMA (protótipo de alta fidelidade).</em></sub>
