"use client"
import styles from '../../page.module.css'
import React, { useEffect, useState } from 'react';
import { EMAIL_DESTINO } from '../../config';
import { enviarContato } from './enviarContato';

const MENSAGEM_SUCESSO = 'Seu formulário foi enviado!';
const MENSAGEM_FALHA = 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes ou entre em contato pelo telefone que está no rodapé da página.';
// O serviço de e-mail gratuito responde devagar (de 30 s a mais de 1 minuto): explicar para o visitante não achar que travou.
const MENSAGEM_DEMORA = 'Enviando sua mensagem... O serviço de e-mail está demorando para responder e isso pode levar até 2 minutos. Mantenha esta página aberta até aparecer a confirmação; não é preciso enviar de novo.';
// Sem resposta no tempo máximo: na prática a mensagem costuma ter sido entregue mesmo assim.
const MENSAGEM_SEM_CONFIRMACAO = 'Não recebemos a confirmação do envio, mas a mensagem provavelmente já foi entregue (o serviço de e-mail às vezes entrega sem responder).';

const CAMPOS_VAZIOS = {
  name: '',
  email: '',
  subject: '',
  message: '',
  honeypot: '', // campo-isca contra robôs (escondido de pessoas)
};

const STATUS_PARADO = {
  submitted: false,
  submitting: false,
  slow: false, // enviando há mais de alguns segundos
  info: { error: false, msg: null },
};

export default function Form() {

  const [status, setStatus] = useState(STATUS_PARADO);
  const [inputs, setInputs] = useState(CAMPOS_VAZIOS);

  // Enquanto o envio não termina, o navegador pergunta antes de fechar ou recarregar a página:
  // se ela sair no meio, uma eventual nova tentativa automática (ver enviarContato.js) se perde.
  useEffect(() => {
    if (!status.submitting) return;
    const avisarAntesDeSair = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', avisarAntesDeSair);
    return () => window.removeEventListener('beforeunload', avisarAntesDeSair);
  }, [status.submitting]);

  const handleServerResponse = (ok, msg) => {
    if (ok) {
      setStatus({ ...STATUS_PARADO, submitted: true, info: { error: false, msg: msg } });
      setInputs(CAMPOS_VAZIOS);
    } else {
      setStatus({ ...STATUS_PARADO, info: { error: true, msg: msg } });
    }
  };
  const handleOnChange = (e) => {
    const { id, value } = e.target;
    setInputs((prev) => ({
      ...prev,
      [id]: value,
    }));
    // Durante o envio os campos ficam somente-leitura (readOnly), então isto quase não é chamado;
    // mesmo assim não se limpa o estado: antes, digitar com o envio em andamento reabilitava o
    // botão e permitia enviar a mesma mensagem duas vezes.
    setStatus((atual) => (atual.submitting ? atual : STATUS_PARADO));
  };
  const handleOnSubmit = async (e) => {
    e.preventDefault();
    if (status.submitting) return;
    // Pessoas não veem nem preenchem o campo-isca. Se veio preenchido é robô:
    // finge que deu certo e descarta a mensagem.
    if (inputs.honeypot) {
      handleServerResponse(true, MENSAGEM_SUCESSO);
      return;
    }
    setStatus({ ...STATUS_PARADO, submitting: true });
    try {
      const resultado = await enviarContato(
        {
          name: inputs.name,
          email: inputs.email,
          subject: inputs.subject,
          message: inputs.message,
        },
        { aoDemorar: () => setStatus((atual) => (atual.submitting ? { ...atual, slow: true } : atual)) },
      );
      if (resultado.confirmado) {
        handleServerResponse(true, MENSAGEM_SUCESSO);
      } else {
        // Os campos ficam preenchidos para o link de e-mail abaixo levar a mensagem junto.
        setStatus({ ...STATUS_PARADO, info: { error: false, msg: MENSAGEM_SEM_CONFIRMACAO, comLinkDeEmail: true } });
      }
    } catch (erro) {
      // O motivo real fica no console (útil para quem mantém o site);
      // o visitante vê só uma mensagem amigável.
      console.error('Falha ao enviar o formulário de contato:', erro);
      if (erro && erro.ativacaoPendente) {
        console.error('O FormSubmit ainda não foi ativado para este e-mail: abra o e-mail de ativação que ele enviou e clique em "Activate Form" (veja o README).');
      }
      handleServerResponse(false, MENSAGEM_FALHA);
    }
  };

  // Plano B quando o envio falha: abre o programa de e-mail do visitante com a
  // mensagem já escrita. Só existe se o destino for um e-mail (não o código do FormSubmit).
  const podeEnviarPorEmail = EMAIL_DESTINO.includes('@');
  const linkEmail = `mailto:${EMAIL_DESTINO}?subject=${encodeURIComponent(inputs.subject)}&body=${encodeURIComponent(`Nome: ${inputs.name}\nE-mail: ${inputs.email}\n\n${inputs.message}`)}`;

  return(
    <section className={styles.center}>
      <div className={styles.chamada}>
        <div className={styles.container}>
          <form onSubmit={handleOnSubmit}>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='name'>Nome</label>
              <input type='text' id='name' name='name' onChange={handleOnChange} className={styles.inputField} required readOnly={status.submitting} value={inputs.name}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='email'>Email</label>
              <input type='email' id='email' name='_replyto' onChange={handleOnChange} className={styles.inputField} required readOnly={status.submitting} value={inputs.email}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='subject'>Assunto</label>
              <input type='text' id='subject' name='subject' onChange={handleOnChange} className={styles.inputField} required readOnly={status.submitting} value={inputs.subject}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='message'>Mensagem</label>
              <textarea type='text-area' id='message' name='message' onChange={handleOnChange} className={styles.inputFieldMessage} required readOnly={status.submitting} value={inputs.message}/>
            </div>
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
              <label htmlFor='honeypot'>Não preencha este campo</label>
              <input type='text' id='honeypot' name='_honey' tabIndex={-1} autoComplete='off' onChange={handleOnChange} value={inputs.honeypot}/>
            </div>
            <button type='submit' className={styles.botaoForm} disabled={status.submitting}>{!status.submitting
              ? !status.submitted
                ? 'Enviar'
                : 'Enviado'
              : 'Enviando...'}</button>
          </form>
          {status.submitting && status.slow && <p role="status">{MENSAGEM_DEMORA}</p>}
          {status.info.error && (
            <div className="error" role="alert">
              {status.info.msg}
              {podeEnviarPorEmail && (
                <> Se preferir, <a href={linkEmail}>envie por e-mail</a>.</>
              )}
            </div>
          )}
          {!status.info.error && status.info.msg && (
            <p role="status">
              {status.info.msg}
              {status.info.comLinkDeEmail && podeEnviarPorEmail && (
                <> Para ter certeza, <a href={linkEmail}>envie por e-mail</a>.</>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
    )
}
