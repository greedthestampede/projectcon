# ProjectCon — site institucional

Site estático feito com **Next.js 16** (App Router) e **React 19**. O comando `npm run build`
gera arquivos estáticos na pasta `out/`, que podem ser publicados no GitHub Pages ou em qualquer
hospedagem de arquivos.

## Comandos

| Comando         | O que faz                                                                  |
| --------------- | -------------------------------------------------------------------------- |
| `npm install`   | instala as dependências                                                    |
| `npm run dev`   | servidor de desenvolvimento em <http://localhost:3000>                     |
| `npm run build` | gera o site estático na pasta `out/`                                       |
| `npm start`     | abre a pasta `out/` num servidor local, para conferir o resultado do build |

> Rode `npm install` (ou `npm ci`) no mesmo sistema operacional em que vai usar o projeto. Não copie
> a pasta `node_modules` entre Windows e Linux: ela traz binários específicos de cada sistema.

## Formulário de contato

As mensagens do formulário chegam por e-mail através do [FormSubmit](https://formsubmit.co), um
serviço gratuito que **não exige cadastro**. O e-mail que recebe as mensagens fica em
`src/app/config.js`.

**Para trocar o e-mail de destino:**

1. Abra `src/app/config.js` e troque o valor de `EMAIL_DESTINO` pelo novo e-mail
   (ou defina `NEXT_PUBLIC_EMAIL_DESTINO` ao gerar o site).
2. Gere o site de novo (`npm run build`) e publique a pasta `out/`.
3. Faça **um envio de teste** pelo site publicado. O FormSubmit manda um e-mail de ativação para o
   endereço novo: abra-o e clique em **Activate Form**. Isso é feito uma única vez por endereço;
   depois as mensagens chegam normalmente. Se o e-mail de ativação não chegar, olhe a caixa de spam.

Observações:

- O FormSubmit é um serviço de terceiros e não garante disponibilidade. Se ele falhar, o formulário
  tenta enviar 3 vezes e, se não conseguir, mostra uma mensagem de erro com um link para o visitante
  enviar por e-mail.
- Para o e-mail não aparecer no código do site, depois de ativar use no lugar dele o código aleatório
  que o FormSubmit envia.
- O FormSubmit guarda as mensagens por 30 dias.
- O envio fica isolado em `src/app/Componentes/Contato/enviarContato.js`: para usar outro serviço no
  futuro, basta trocar essa função.

## Publicar no GitHub Pages

1. `npm run build`
2. Publique o **conteúdo** da pasta `out/` (por exemplo, com a ação oficial do GitHub Pages). O arquivo
   `.nojekyll` já vai junto: sem ele, o GitHub Pages ignora a pasta `_next` e o site fica sem estilos.

Se o site ficar numa subpasta (`usuario.github.io/nome-do-repositorio`), é preciso configurar `basePath`
no `next.config.js` e ajustar os caminhos de imagem escritos à mão (`src="/logos.png"` e semelhantes).
Em domínio próprio ou em `usuario.github.io` isso não é necessário.

## Versão anterior

O site como era antes da migração para o Next 16 (Next 13.5.11 + React 18) está no commit `5d1f88e`.
Uma cópia dele pode existir na pasta `versao-anterior/`, que o git ignora: ela serve só para comparar
localmente e pode ser apagada quando a migração for aprovada.
