import Link from "next/link";

/** Static-host compatible redirect for retired work URLs, including without JavaScript. */
export default function LegacyWorkRedirect() {
  return <main>
    <meta httpEquiv="refresh" content="0;url=/sectors-and-industries" />
    <Link href="/sectors-and-industries">Continue to Sectors &amp; Industries</Link>
  </main>;
}
