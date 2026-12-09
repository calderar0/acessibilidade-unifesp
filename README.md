# E4 — Redesign acessível (protótipo acadêmico)

Protótipo navegável do redesign acessível da jornada do licenciamento anual de veículo (página inicial → carta de serviço → escolha do veículo), feito na UC **Acessibilidade Digital (UNIFESP)** a partir da avaliação do portal do DETRAN-SP (entregas E2 e E3).

> **Não é um site oficial.** O layout espelha a estrutura do portal avaliado, mas sem logotipo, imagens ou marca oficiais; notícias e respostas de FAQ são ilustrativas. O login gov.br não é reproduzido e o site não presta nenhum serviço (sem formulários de dados pessoais).

**Dupla:** Felipe Soares Calderaro e Isabella Maria Ribeiro

## Páginas

| Página | Arquivo | O que demonstra |
|---|---|---|
| Página inicial (P1) | `index.html` | Cabeçalho acessível, painel de acessibilidade, busca, abas de categoria |
| Carta de serviço (P2) | `servico-licenciamento.html` | Trilha de navegação, H1, foco visível em "Iniciar Serviço", acordeão acessível, diálogo no lugar do login |
| Escolha do veículo (P4) | `licenciar-veiculo.html` | "Meus Veículos" abre, na própria página, uma lista fictícia de veículos com a situação do pagamento: o primeiro leva à página final e os outros abrem um aviso. "Veículos de outras pessoas" abre um aviso. Nome em português e foco visível |
| Licenciamento concluído (fictícia) | `licenciamento-concluido.html` | Situação "em dia e pago", pré-visualização do CRLV-e fictício e botões para baixar ou abrir o PDF |
| Sobre | `sobre.html` | Relação entre achados do E2/E3 e decisões do redesign |

A lista de veículos e a página final são fictícias e mostram um possível fim do fluxo. Não tivemos acesso às telas reais depois da escolha do veículo, então elas não fazem parte da avaliação do E2/E3. Os dados são genéricos e o PDF (`arquivos/crlv-e-2026-ficticio.pdf`) traz a marca "sem validade".

O PDF é gerado a partir de `arquivos/crlv-e-ficticio.html`, impresso pelo Edge ou Chrome sem cabeçalho e rodapé (o PDF sai marcado, com idioma pt-BR):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --no-pdf-header-footer --print-to-pdf="$PWD\arquivos\crlv-e-2026-ficticio.pdf" "file:///$($PWD -replace '\\','/')/arquivos/crlv-e-ficticio.html"
```

## Componentes redesenhados

1. **Cabeçalho e barra de acessibilidade** (A01, A04, A06, A10, A13): barra no topo com "Ir para o conteúdo" (Alt+1), "Ir para o menu" (Alt+2), "Ir para o rodapé" (Alt+3) e "Alto contraste" (Alt+4); botões nativos com `aria-expanded`, Enter e Espaço abrem, Esc fecha e devolve o foco; rótulos visíveis em português; modo "Alto contraste" com cores medidas; "Menu" e "Acessibilidade" sempre visíveis no layout compacto.
2. **Indicador de foco** (A02, A10): estilo único em `:focus-visible` — contorno de 3 px escuro e halo amarelo de 4 px.
3. **Cabeçalho da página de serviço** (A09, A11): trilha com `aria-current="page"` e contraste ≥ 4,5:1; título do serviço em H1.

Extras: abas de categoria no padrão WAI-ARIA (setas, Home, End) e aviso de WhatsApp no texto da página em vez de modal automático (A03, A14).

## Teclas de atalho

| Atalho | Ação |
|---|---|
| Alt + 1 | Ir para o conteúdo |
| Alt + 2 | Ir para o menu |
| Alt + 3 | Ir para o rodapé |
| Alt + 4 | Ligar/desligar alto contraste |

No Mac, use Option no lugar de Alt.

## Tecnologia

HTML, CSS e JavaScript puros, sem dependências nem etapa de build. As preferências do painel ficam no `localStorage` do navegador.

## Verificação feita

48 verificações automatizadas com Playwright (ordem do Tab, atalhos Alt+1 a Alt+4, foco visível, abrir e fechar com Enter, Espaço e Esc, estados ARIA, mensagens de status, contraste de texto nos dois temas, ausência de rolagem horizontal a 640 e 320 CSS px, nas quatro páginas). Essas verificações são anteriores à lista fictícia de veículos e à página de licenciamento concluído. Não foi testado com pessoas com deficiência.
