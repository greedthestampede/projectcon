// Configuração do formulário de contato.
//
// COMO TROCAR QUEM RECEBE AS MENSAGENS DO FORMULÁRIO
//   1. Troque o e-mail abaixo pelo e-mail que deve receber as mensagens.
//   2. Gere o site de novo ("npm run build") e publique o conteúdo da pasta "out".
//   3. Faça UM envio de teste pelo site publicado. O FormSubmit manda um e-mail de
//      ativação para o endereço novo: abra-o e clique em "Activate Form". Isso é
//      feito uma única vez por endereço; depois as mensagens chegam normalmente.
//      O FormSubmit é lento: a resposta desse primeiro envio e a página de ativação podem levar
//      1 a 2 minutos. É normal, espere. (Detalhes no README.)
//
// Dica opcional: depois de ativar, o FormSubmit envia um código aleatório. Dá para
// colocar esse código aqui no lugar do e-mail, assim o e-mail não aparece no código
// do site. (Também dá para definir NEXT_PUBLIC_EMAIL_DESTINO ao gerar o site.)

export const EMAIL_NAO_CONFIGURADO = 'COLOQUE-AQUI-O-EMAIL'

export const EMAIL_DESTINO = process.env.NEXT_PUBLIC_EMAIL_DESTINO || EMAIL_NAO_CONFIGURADO
