import styles from '../../page.module.css';

// Mapa do Google (embed sem chave de API) apontando para o endereço do rodapé.
// O mapa anterior (Locator Plus, hospedado no Google Cloud Storage) parou de
// funcionar: o projeto dele teve a conta de faturamento encerrada (erro HTTP 403).
const ENDERECO = 'R. Cap. Antônio Rosa, 376 - Pinheiros, São Paulo - SP, 01443-010';

export default function Mapa() {
    return (
        <section className={styles.centerAlternado}>
            <div className={styles.mapa}>
                <iframe
                    title="Mapa com a localização da ProjectCon"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(ENDERECO)}&output=embed`}
                    height="100%" width="100%" style={{border: 0}}
                    loading="lazy" referrerPolicy="no-referrer-when-downgrade">
                </iframe>
            </div>
        </section>
    )
}
