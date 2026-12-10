# Redesign acessível Portal Trânsito (protótipo acadêmico)

Protótipo navegável do redesign acessível da jornada do licenciamento anual de veículo (página inicial → página do serviço → escolha do veículo), feito na UC **Acessibilidade Digital (UNIFESP)** a partir da avaliação do portal do DETRAN-SP.

> **Não é um site oficial.** O layout espelha a estrutura do portal avaliado, mas sem logotipo, imagens ou marca oficiais; notícias e respostas de FAQ são ilustrativas. O login gov.br não é reproduzido e o site não presta nenhum serviço (sem formulários de dados pessoais).

**Dupla:** Felipe Soares Calderaro e Isabella Maria Ribeiro

## Páginas

| Página | Arquivo | O que demonstra |
|---|---|---|
| Página inicial (P1) | `index.html` | Cabeçalho acessível, painel de acessibilidade, busca, abas de categoria |
| Página do serviço (P2) | `servico-licenciamento.html` | Trilha de navegação, H1, foco visível em "Iniciar Serviço", lista acessível, Pop-up lugar do login |
| Escolha do veículo (P4) | `licenciar-veiculo.html` | "Meus Veículos" abre, na própria página, uma lista fictícia de veículos com a situação do pagamento: o primeiro leva à página final e os outros abrem um aviso; "Veículos de outras pessoas" abre um aviso. |
| Licenciamento concluído (Página fictícia - imaginada pela dupla) | `licenciamento-concluido.html` | Situação "em dia e pago", pré-visualização do CRLV-e fictício e botões para baixar ou abrir o PDF |

A lista de veículos e a página final são fictícias e mostram um possível fim do fluxo. Não tivemos acesso às telas reais depois da escolha do veículo, visto que não possuímos automóveis em nossos nomes, então elas não fazem parte da avaliação. Os dados e o PDF (`arquivos/crlv-e-2026-ficticio.pdf`) são genéricos.

## Componentes redesenhados

1. **Cabeçalho e barra de acessibilidade** (A01, A04, A06, A10, A13): barra no topo com "Ir para o conteúdo" (Alt+1), "Ir para o menu" (Alt+2), "Ir para o rodapé" (Alt+3) e "Alto contraste" (Alt+4); Enter e Espaço abrem, Esc fecha e devolve o foco; rótulos visíveis em português; modo "Alto contraste" com cores medidas; "Menu" e "Acessibilidade" sempre visíveis no layout compacto.
2. **Indicador de foco** (A02, A10): contorno de 3 px escuro e halo amarelo de 4 px.
3. **Cabeçalho da página de serviço** (A09, A11): trilha de navegação.

Extras:
- Aviso de WhatsApp no texto da página em vez de modal automático;
- Navegação de tipos de serviços ou perguntas frequentes funcionam com setas e TAB. Onde setas decidem o tema e o TAB a subcategoria.

## Teclas de atalho

| Atalho | Ação |
|---|---|
| Alt + 1 | Ir para o conteúdo |
| Alt + 2 | Ir para o menu |
| Alt + 3 | Ir para o rodapé |
| Alt + 4 | Ligar/desligar alto contraste |

No Mac, use Option no lugar de Alt.

## Tecnologia

HTML, CSS e JavaScript puros - As preferências do painel ficam no `localStorage` do navegador.

## Verificação feita

48 verificações automatizadas com Playwright (ordem do Tab, atalhos Alt+1 a Alt+4, foco visível, abrir e fechar com Enter, Espaço e Esc, estados ARIA, mensagens de status, contraste de texto nos dois temas, ausência de rolagem horizontal a 640 e 320 CSS px, nas quatro páginas). Essas verificações são anteriores à lista fictícia de veículos e à página de licenciamento concluído. Não foi testado com pessoas com deficiência.
