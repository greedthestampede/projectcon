// Envio do formulário de contato para o e-mail configurado em src/app/config.js,
// usando o FormSubmit (https://formsubmit.co): gratuito, sem cadastro nem senha.
// Para usar outro serviço no futuro, basta trocar esta função: o formulário
// (form.js) só chama enviarContato() e trata o sucesso ou o erro.
import { EMAIL_DESTINO, EMAIL_NAO_CONFIGURADO } from '../../config'

// O serviço gratuito às vezes demora ou não responde. Por isso cada tentativa tem
// um limite de tempo e, se falhar por rede ou servidor, tentamos de novo (até
// TENTATIVAS vezes). Efeito colateral raro: se a resposta se perder depois de a
// mensagem já ter sido entregue, o e-mail pode chegar duplicado. Isso é preferível
// a perder a mensagem.
const TENTATIVAS = 3
const TEMPO_LIMITE_MS = 7000

// O serviço respondeu e recusou o envio: repetir não adianta.
class ErroDefinitivo extends Error {}

export async function enviarContato({ name, email, subject, message }) {
  if (EMAIL_DESTINO === EMAIL_NAO_CONFIGURADO) {
    throw new ErroDefinitivo('E-mail de destino não configurado: edite src/app/config.js')
  }

  const url = `https://formsubmit.co/ajax/${EMAIL_DESTINO}`
  const corpo = JSON.stringify({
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
  })

  let ultimoErro
  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
    const controle = new AbortController()
    const relogio = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS)
    try {
      const resposta = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: corpo,
        signal: controle.signal,
      })
      const dados = await resposta.json().catch(() => ({}))
      if (resposta.ok && String(dados.success) !== 'false') return dados

      const motivo = dados.message || `HTTP ${resposta.status}`
      // 4xx ou "success: false" = recusado pelo serviço (não adianta repetir);
      // 5xx = problema no servidor, tenta de novo.
      if (resposta.status < 500) throw new ErroDefinitivo(motivo)
      ultimoErro = new Error(motivo)
    } catch (erro) {
      if (erro instanceof ErroDefinitivo) throw erro
      ultimoErro = erro // sem rede, tempo esgotado ou resposta ilegível
    } finally {
      clearTimeout(relogio)
    }
  }
  throw ultimoErro
}
