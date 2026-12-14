import Link from 'next/link'
import styles from '../../page.module.css'

export default function Footer() {
    return(
        <div className={styles.foot}>
      <div className={styles.footCentro}>
      <div className={styles.chamada_footAlternado}>
        <Link href="/" prefetch={false}>Página Inicial</Link>
        <Link href="/projetos" prefetch={false}>Projetos</Link>
        <Link href="/sobre_nos" prefetch={false}>Sobre Nós</Link>
        <Link href="/contatos" prefetch={false}>Contatos</Link>
      </div>
      <div className={styles.chamada_foot}>
        <h3 className={styles.tituloFoot}>Telefone</h3>
        <p>+55 (11) 3061-4010</p>
        <h3 className={styles.tituloFoot}>Endereço</h3>
        <p>R. Cap. Antônio Rosa, 376 - Pinheiros, São Paulo - SP, 01443-010</p>
      </div>
      <div className={styles.chamada_footAlternado}>
        <h3 className={styles.tituloFoot}>Redes Sociais</h3>
        <Link href="https://wa.me/55119XXXXXXXX" target='_blank'>Whatsapp</Link>
        <Link href="https://www.linkedin.com" target='_blank'>LinkedIn</Link>
        <Link href="https://www.instagram.com" target='_blank'>Instagram</Link>
      </div>
    </div>
      </div>
    )
}