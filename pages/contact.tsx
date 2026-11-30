import Head from 'next/head'
import Script from 'next/script'
import SiteNavigation from '../components/SiteNavigation'
import styles from '../styles/site.module.css'

export default function Contact() {
  return (
    <>
      <Head>
        <title>Contact OpenIssuer</title>
        <meta
          name="description"
          content="Contact the OpenIssuer creator with a question, feedback, or an idea."
        />
      </Head>
      <Script src="https://tally.so/widgets/embed.js" strategy="lazyOnload" />
      <main className={styles.page}>
        <SiteNavigation />

        <section className={styles.contentPage}>
          <p className={styles.eyebrow}>Get in touch</p>
          <h1>Contact OpenIssuer</h1>
          <p>
            Have a question, feedback, or an idea? Send me a message using the
            form below.
          </p>

          <div className={styles.contactFormFrame}>
            <iframe
              data-tally-src="https://tally.so/embed/M1RWKk?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
              src="https://tally.so/embed/M1RWKk?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
              title="Contact OpenIssuer form"
              loading="lazy"
              width="100%"
              height="650"
              frameBorder="0"
              marginHeight={0}
              marginWidth={0}
            />
          </div>
          <p className={styles.contactFallback}>
            If the form doesn’t load, you can also{' '}
              <a href="https://tally.so/r/M1RWKk" target="_blank" rel="noreferrer">
              open it directly
            </a>
            .
          </p>
        </section>
      </main>
    </>
  )
}
