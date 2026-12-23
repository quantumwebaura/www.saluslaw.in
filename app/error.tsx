"use client";
import Link from "next/link";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="state-page">
      <span className="eyebrow">AN UNEXPECTED ERROR</span>
      <h1>Something went wrong.</h1>
      <p>Please try again or return home.</p>
      <button className="button" onClick={reset}>
        Try again ↗
      </button>
      <Link className="text-link" href="/">
        Back to home
      </Link>
    </main>
  );
}
