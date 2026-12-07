# Simulado PRF

Site pessoal de itens Certo/Errado no estilo Cebraspe, separados pelas matérias do edital da PRF.

## Como abrir

- **No celular:** publique a pasta na Vercel (plano gratuito). Em vercel.com, crie um projeto importando esta pasta (pelo GitHub ou com `vercel` na linha de comando). Não há etapa de build.
- **No computador:** abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos JSON. Use a extensão Live Server do VS Code ou publique na Vercel.

## Como pedir mais questões

1. Resolva as questões e vote “Fácil” ou “Difícil” depois de cada uma.
2. No site, toque em **Baixar desempenho.json** e salve o arquivo nesta pasta.
3. Peça ao Claude o próximo lote. A mistura é: 40% para temas que você errou ou votou difícil, 10% para temas que votou fácil e 50% pelo padrão da banca. As questões novas nunca apagam as antigas.

## Estrutura

- `index.html`: o site inteiro.
- `questoes/`: um arquivo JSON por matéria e o `indice.json`.
- `ferramentas/indexar.py`: valida o banco e atualiza o índice.
- `skills/`: as regras do projeto (`simulado-prf`) e os padrões da banca (`padroes-cebraspe`).
