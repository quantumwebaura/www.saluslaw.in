import Link from "next/link";
export default function NotFound() {
  return (
    <main className="state-page">
      <span className="eyebrow">404 / PAGE NOT FOUND</span>
      <h1>The page has moved beyond view.</h1>
      <p>Return to the beginning or explore the practice areas.</p>
      <Link className="button" href="/">
        Back to home ↗
      </Link>
    </main>
  );
}
