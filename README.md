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
   O primeiro envio mostra a mensagem de erro (é esperado até ativar) e a mensagem de teste é
   entregue assim que o endereço é ativado.
   Atenção: o FormSubmit é lento. A resposta do primeiro envio e a página do botão **Activate Form**
   podem levar de 1 a 2 minutos para abrir. É normal: espere, não clique de novo.

**Como o envio se comporta** (medido em dezembro de 2026 com dezenas de envios de teste):

- O FormSubmit é **lento**: ele só responde depois de entregar o e-mail, e isso leva de 30 segundos
  a mais de 1 minuto. Por isso o formulário espera a resposta de verdade (até 2,5 minutos), avisa o
  visitante a partir de 8 segundos e pede para ele manter a página aberta.
- Mesmo quando o navegador desiste de esperar, o FormSubmit **entrega** a mensagem. Por isso o
  formulário **nunca repete** um envio depois de esperar sem resposta: repetir só duplicaria o e-mail.
  (A versão anterior desistia aos 7 segundos, mostrava erro e ainda mandava a mensagem 3 vezes.)
- Quando o FormSubmit responde "enviado", o e-mail chegou. Quando responde com erro de servidor
  (HTTP 500) a mensagem **não** foi entregue; aí o formulário tenta de novo sozinho (até 3 tentativas,
  também em caso de falha de conexão ou bloqueio por extensão do navegador).
- Se mesmo assim falhar, o visitante vê uma mensagem de erro com um link para enviar a mensagem por
  e-mail (a mensagem digitada é mantida). Se a confirmação não chegar em 2,5 minutos, o visitante é
  avisado de que a mensagem provavelmente já foi entregue.
- Enquanto o envio está em andamento, o navegador pergunta antes de fechar ou recarregar a página.

Outras observações:

- O FormSubmit é um serviço de terceiros e não garante disponibilidade.
- Para o e-mail não aparecer no código do site, depois de ativar use no lugar dele o código aleatório
  que o FormSubmit envia.
- O FormSubmit guarda as mensagens por 30 dias.
- O envio fica isolado em `src/app/Componentes/Contato/enviarContato.js`: para usar outro serviço no
  futuro, basta trocar essa função. Os serviços equivalentes que são mais rápidos (Web3Forms,
  Formspree) exigem cadastro.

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
