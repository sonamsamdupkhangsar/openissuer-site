import Head from 'next/head'
import Link from 'next/link'
import SiteNavigation from '../components/SiteNavigation'
import styles from '../styles/site.module.css'

export default function About() {
  return (
    <>
      <Head>
        <title>About Me | OpenIssuer</title>
        <meta
          name="description"
          content="Learn about OpenIssuer, a multi-tenant identity platform built around OAuth 2.0 and OpenID Connect."
        />
      </Head>
      <main className={styles.page}>
        <SiteNavigation />

        <section className={styles.contentPage}>
          <p className={styles.eyebrow}>About Me</p>
          <h1>Identity for applications with more than one tenant.</h1>
          <p>
            OpenIssuer is a multi-tenant identity platform designed to help small
            teams add standards-based OAuth 2.0 and OpenID Connect to their
            applications without the cost and operational overhead of building an
            identity platform from scratch. It brings tenant-specific issuers
            together with tools to manage OAuth clients, users, organizations,
            and roles—so teams can focus more on their applications and less on
            assembling the identity layer.
          </p>

          <section className={styles.docsSection}>
            <h2>The problem OpenIssuer addresses</h2>
            <p>
              Small teams often need the same standards-based identity capabilities
              as larger organizations, but may not have the budget or engineering
              capacity to assemble and operate them independently. OpenIssuer aims
              to bridge that gap by bringing tenant-aware issuer configuration,
              client registration, and administration into one system, while
              keeping tenant boundaries and application flows visible and explicit.
            </p>
          </section>

          <section className={styles.docsSection}>
            <h2>A note from the creator</h2>
            <p>
              I’m Sonam Samdupkhangsar, the creator of OpenIssuer. I’m interested
              in how identity standards can support real application needs without
              making tenant boundaries and administration harder to understand.
              I’m building OpenIssuer as a working platform and making selected
              application code and documentation available so others can explore,
              learn from, and contribute to the parts that are open source.
            </p>
            <div className={styles.calloutLinks}>
              <a href="https://github.com/sonamsamdupkhangsar" target="_blank" rel="noreferrer">
                Explore OpenIssuer on GitHub
              </a>
            </div>
          </section>

          <div className={styles.linkGrid}>
            <Link href="/architecture">Explore the architecture</Link>
            <Link href="/docs">Read the integration docs</Link>
            <Link href="/source-repositories">Browse application repositories</Link>
          </div>
        </section>
      </main>
    </>
  )
}
