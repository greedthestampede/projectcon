"use client"
import styles from '../../page.module.css'
import React, { useState } from 'react';
import { EMAIL_DESTINO } from '../../config';
import { enviarContato } from './enviarContato';

const MENSAGEM_SUCESSO = 'Seu formulário foi enviado!';
const MENSAGEM_FALHA = 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes ou entre em contato pelo telefone que está no rodapé da página.';

const CAMPOS_VAZIOS = {
  name: '',
  email: '',
  subject: '',
  message: '',
  honeypot: '', // campo-isca contra robôs (escondido de pessoas)
};

export default function Form() {

  const [status, setStatus] = useState({
    submitted: false,
    submitting: false,
    info: { error: false, msg: null },
  });
  const [inputs, setInputs] = useState(CAMPOS_VAZIOS);

  const handleServerResponse = (ok, msg) => {
    if (ok) {
      setStatus({
        submitted: true,
        submitting: false,
        info: { error: false, msg: msg },
      });
      setInputs(CAMPOS_VAZIOS);
    } else {
      setStatus({
        submitted: false,
        submitting: false,
        info: { error: true, msg: msg },
      });
    }
  };
  const handleOnChange = (e) => {
    const { id, value } = e.target;
    setInputs((prev) => ({
      ...prev,
      [id]: value,
    }));
    setStatus({
      submitted: false,
      submitting: false,
      info: { error: false, msg: null },
    });
  };
  const handleOnSubmit = async (e) => {
    e.preventDefault();
    // Pessoas não veem nem preenchem o campo-isca. Se veio preenchido é robô:
    // finge que deu certo e descarta a mensagem.
    if (inputs.honeypot) {
      handleServerResponse(true, MENSAGEM_SUCESSO);
      return;
    }
    setStatus({
      submitted: false,
      submitting: true,
      info: { error: false, msg: null },
    });
    try {
      await enviarContato({
        name: inputs.name,
        email: inputs.email,
        subject: inputs.subject,
        message: inputs.message,
      });
      handleServerResponse(true, MENSAGEM_SUCESSO);
    } catch (erro) {
      // O motivo real fica no console (útil para quem mantém o site);
      // o visitante vê só uma mensagem amigável.
      console.error('Falha ao enviar o formulário de contato:', erro);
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
              <input type='text' id='name' name='name' onChange={handleOnChange} className={styles.inputField} required value={inputs.name}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='email'>Email</label>
              <input type='email' id='email' name='_replyto' onChange={handleOnChange} className={styles.inputField} required value={inputs.email}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='subject'>Assunto</label>
              <input type='text' id='subject' name='subject' onChange={handleOnChange} className={styles.inputField} required value={inputs.subject}/>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.inputLabel} htmlFor='message'>Mensagem</label>
              <textarea type='text-area' id='message' name='message' onChange={handleOnChange} className={styles.inputFieldMessage} required value={inputs.message}/>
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
          {status.info.error && (
            <div className="error" role="alert">
              {status.info.msg}
              {podeEnviarPorEmail && (
                <> Se preferir, <a href={linkEmail}>envie por e-mail</a>.</>
              )}
            </div>
          )}
          {!status.info.error && status.info.msg && <p>{status.info.msg}</p>}
        </div>
      </div>
    </section>
    )
}
