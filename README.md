# Fee 75 LAB · Pacotes P, M e G

Apresentação comercial genérica para vender o fee da 75 LAB em reuniões, no visual das Credenciais (75lab.com.br).
Palco fixo 1600×900, 14 telas, navegação por setas, clique, swipe e sumário (tecla M).

- No ar: https://projetos.75lab.com.br/fee-75lab/
- PDF: https://projetos.75lab.com.br/fee-75lab/Fee-75LAB.pdf (capa com link + uma página por tela; a tela 12 vira 4 páginas, uma por etapa do Ariuno)

## Pacotes (proposta inicial, ajustar antes de mandar para cliente)

| | P · Pulso | M · Motor (mais escolhido) | G · Escala |
|---|---|---|---|
| Mensal | R$ 12.900 | R$ 24.900 | R$ 42.900 |
| Horas/mês | 80 h | 180 h | 320 h |
| Jobs em paralelo | até 2 | até 5 | sem teto fixo |
| Peça simples | 3 dias úteis | 2 dias úteis | 1 dia útil |
| Rodadas de ajuste | 2 por peça | 3 por peça | livres, dentro das horas |
| Urgência 24 h | não | 2/mês | 4/mês |
| Saldo de horas | não acumula | 20% por 1 mês | 30% por 2 meses |
| Hora excedente | R$ 185 | R$ 165 | R$ 145 |
| Contrato mínimo | 6 meses | 12 meses | 12 meses |

Regras para todos (tela 11): briefing pelo Ariuno, relatório de horas até o 5º dia útil, excedente só com aceite,
urgência fora do pacote a 1,5×, produção à parte com custo aberto, upgrade no mês seguinte, downgrade a cada 90 dias,
arquivo aberto é do cliente, reajuste anual pelo IPCA, saída com 30 dias após o mínimo. Primeiro mês com imersão do Método 75.

Os valores aparecem em: `fonte/telas.html` (telas 05 a 09) e `fonte/deck.js` (calculadora, constante `PAC`).
A calculadora (tela 10) usa 3 h por peça, 20 h por projeto 3D com executivo, 12 h por apresentação, 40 h por campanha com KV,
120 h por feira, mais 10% de gestão.

## Números usados

- Operação 75 LAB: Credenciais (Ariuno, 28/10/2025 a 27/10/2026).
- Caso Alltak (tela 13): deck alltak-fee-2027 (Ariuno, 01/12/2025 a 05/11/2026). Só operação, sem valores do contrato.

## Como mexer

- `fonte/telas.html` conteúdo · `fonte/fee.css` estilo das telas novas · `fonte/base.css`, `quem-somos.css`, `credenciais.css` identidade · `fonte/deck.js` navegação e interações.
- `python3 fonte/build.py` monta `index.html`, `assets/deck.css|js` e `versao.txt`.
- PDF: servir uma cópia da pasta em http://localhost:4797/ e rodar `node fonte/gerar-pdf.mjs http://localhost:4797/ Fee-75LAB.pdf` (capa gerada por `fonte/pdf-capa.py`).
