import Link from 'next/link'
import styles from '../styles/site.module.css'

export default function SiteNavigation() {
  return (
    <nav className={styles.nav} aria-label="Main navigation">
      <Link href="/" className={styles.brand}>OpenIssuer</Link>
      <div className={styles.navLinks}>
        <Link href="/free">Free</Link>
        <Link href="/demo">Demo</Link>
        <Link href="/docs">Docs</Link>
        <Link href="/tenant-provisioning">Request a tenant</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/about">About Me</Link>
      </div>
    </nav>
  )
}
