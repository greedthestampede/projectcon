// Envio do formulário de contato para o e-mail configurado em src/app/config.js,
// usando o FormSubmit (https://formsubmit.co): gratuito, sem cadastro nem senha.
// Para usar outro serviço no futuro, basta trocar esta função: o formulário
// (form.js) só chama enviarContato() e trata o resultado.
//
// O QUE FOI MEDIDO NO FORMSUBMIT (dezembro de 2026, dezenas de envios de teste) E POR QUE
// O CÓDIGO É ASSIM:
//  - Ele só responde DEPOIS de entregar o e-mail, e é lento: a resposta costuma levar de 30 a
//    90 segundos (a ativação de um endereço novo chegou a levar quase 2 minutos).
//  - Mesmo que o navegador desista de esperar, ele ENTREGA a mensagem (4 de 4 desistências
//    aos 3 s chegaram). A versão antiga desistia aos 7 s, mostrava "erro" ao visitante e ainda
//    repetia o envio: o erro era falso e o destinatário recebia e-mails duplicados.
//  - Resposta "success: true" = e-mail entregue (nenhuma exceção nas respostas medidas).
//  - HTTP 500 = NÃO entregue. Acontece em cerca de 1 a cada 18 envios (2 de 36 nos testes,
//    inclusive em envios feitos um de cada vez). Nesse caso repetir é seguro e necessário.
//  - O FormSubmit limita a taxa por IP: depois de dezenas de pedidos seguidos do mesmo IP
//    (só aconteceu nos testes) responde HTTP 429 ("Rate limit exceeded"). Um visitante comum
//    não chega perto disso; é tratado como recusa.
// Por isso: uma tentativa por vez, esperando a resposta de verdade; só repete quando a mensagem
// certamente não foi entregue (HTTP 5xx ou falha de rede); nunca repete depois de esperar sem resposta.
import { EMAIL_DESTINO, EMAIL_NAO_CONFIGURADO } from '../../config'

const TENTATIVAS = 3
// Tempo máximo esperando a resposta de UMA tentativa (as respostas medidas passaram de 90 s).
const ESPERA_MAXIMA_MS = 150000
// Depois disto sem resposta, avisa a tela (aoDemorar) para explicar a lentidão ao visitante.
const AVISO_DE_DEMORA_MS = 8000
// Pausas antes da 2ª e da 3ª tentativa.
const PAUSAS_ENTRE_TENTATIVAS_MS = [3000, 8000]
// "keepalive" deixa o navegador terminar o envio mesmo se o visitante sair da página, mas só
// aceita corpos menores que 64 KB (e dá erro, perdendo a mensagem, se passar). Conta em BYTES
// (acentos e emojis ocupam até 4) e deixa folga para os cabeçalhos do multipart.
const LIMITE_PARA_KEEPALIVE_BYTES = 40000

// O serviço respondeu e recusou o envio: repetir não adianta.
// ativacaoPendente = o endereço de destino ainda não foi ativado (ver README).
export class ErroDefinitivo extends Error {
  constructor(mensagem, { ativacaoPendente = false } = {}) {
    super(mensagem)
    this.ativacaoPendente = ativacaoPendente
  }
}

const pausar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

// Devolve { confirmado: true } quando o FormSubmit confirmou a entrega, ou { confirmado: false }
// quando não veio resposta no tempo máximo (a mensagem provavelmente foi entregue mesmo assim).
// Lança um erro quando o envio falhou de verdade.
// opcoes.aoDemorar: chamada uma vez se a resposta demorar mais que AVISO_DE_DEMORA_MS.
export async function enviarContato({ name, email, subject, message }, { aoDemorar } = {}) {
  if (EMAIL_DESTINO === EMAIL_NAO_CONFIGURADO) {
    throw new ErroDefinitivo('E-mail de destino não configurado: edite src/app/config.js')
  }

  const url = `https://formsubmit.co/ajax/${EMAIL_DESTINO}`
  const campos = {
    // campos que aparecem na mensagem recebida
    name,
    email,
    subject,
    message,
    // opções do FormSubmit (começam com "_" e não aparecem como campos)
    _subject: `Contato pelo site: ${subject}`,
    _replyto: email,
    _template: 'table',
    _captcha: 'false',
  }
  // multipart/form-data é uma requisição "simples" para o navegador: não precisa da consulta
  // prévia (preflight) de CORS, então há um passo a menos que pode falhar.
  const montarCorpo = () => {
    const corpo = new FormData()
    for (const [nome, valor] of Object.entries(campos)) corpo.append(nome, valor)
    return corpo
  }
  const keepalive = new TextEncoder().encode(Object.values(campos).join('')).length < LIMITE_PARA_KEEPALIVE_BYTES

  const relogioDoAviso = setTimeout(() => aoDemorar && aoDemorar(), AVISO_DE_DEMORA_MS)
  try {
    let ultimoErro
    for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
      if (tentativa > 1) await pausar(PAUSAS_ENTRE_TENTATIVAS_MS[tentativa - 2])

      const controle = new AbortController()
      const relogioDoLimite = setTimeout(() => controle.abort(), ESPERA_MAXIMA_MS)
      try {
        const resposta = await fetch(url, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: montarCorpo(),
          keepalive,
          signal: controle.signal,
        })
        const dados = await resposta.json().catch(() => ({}))
        if (resposta.ok && String(dados.success) === 'true') return { confirmado: true }

        const motivo = dados.message || `HTTP ${resposta.status}`
        // 4xx ou "success: false" (o FormSubmit responde HTTP 200 quando pede ativação) =
        // recusado pelo serviço: não adianta repetir. 5xx = erro do servidor, não entregou: repete.
        if (resposta.status < 500) throw new ErroDefinitivo(motivo, { ativacaoPendente: /activat/i.test(motivo) })
        ultimoErro = new Error(motivo)
      } catch (erro) {
        if (erro instanceof ErroDefinitivo) throw erro
        // Sem resposta no tempo máximo: NÃO repete (provavelmente já foi entregue; repetir duplicaria).
        if (erro && erro.name === 'AbortError') return { confirmado: false }
        ultimoErro = erro // sem rede, bloqueado por extensão do navegador, etc.: nada foi entregue
      } finally {
        clearTimeout(relogioDoLimite)
      }
    }
    throw ultimoErro
  } finally {
    clearTimeout(relogioDoAviso)
  }
}
