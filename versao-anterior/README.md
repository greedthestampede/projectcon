# Versão anterior (Next 13.5.11 + React 18.2)

Esta pasta guarda o site **antes da migração para o Next 16**, exatamente como estava no
commit `5d1f88e`: já com a limpeza de avisos, o formulário via FormSubmit e o mapa novo,
mas ainda no Next 13 / React 18.

Serve para **comparar as duas versões** e para voltar atrás se algo da migração não agradar.

## Como rodar

```bash
cd versao-anterior
npm ci             # instala as dependências (use sempre no mesmo sistema operacional em que vai rodar)
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # gera o site estático na pasta out/
npx serve out      # (opcional) para ver o resultado do build
```

O e-mail que recebe as mensagens do formulário está em `src/app/config.js`
(veja o README da raiz do projeto).

## Quando apagar

Quando a migração estiver aprovada, esta pasta pode ser apagada: a versão anterior também
continua no histórico do git (commit `5d1f88e`).
