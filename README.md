# Portfólio · Leonardo Kraisch

[![CI](https://github.com/LeonardoKraisch/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/LeonardoKraisch/portfolio/actions/workflows/ci.yml)

Site pessoal em português e inglês: [leonardokraisch.dev](https://leonardokraisch.dev).

O destaque é a **Figura 1**: o [Agendador](https://github.com/LeonardoKraisch/agendador) ao vivo, com a revisão de cada mensagem ao lado da conversa. Ela mostra o que a IA leu, o que as regras corrigiram (riscado e marca-texto) e a decisão final. Os dados vêm do rastro que a API do Agendador devolve com `trace: true`.

## Decisões

- **Sem cookies de terceiros.** O portfólio é outro domínio, então a sessão da demo é um valor assinado pela API e guardado só em memória. A API só aceita a chamada de origens da sua lista `PORTFOLIO_ORIGINS`.
- **CSP estrita.** O site só se conecta a ele mesmo e à API do Agendador; não pode ser embutido em outro site.
- **Conteúdo tipado.** Todo o texto fica em `content/dictionary.ts`. O inglês tem o tipo do português, e um teste confere que a estrutura dos dois é idêntica, que não há texto vazio e que não há telefone publicado.
- **Um único movimento.** A revisão se desenha passo a passo e respeita `prefers-reduced-motion`.

## Rodando

```bash
npm install
npm run dev        # http://localhost:3001 (porta já autorizada na API do Agendador)
npm test
npm run typecheck
```

`NEXT_PUBLIC_AGENDADOR_URL` troca a API da demo; o padrão é a produção.

## Licença

MIT
