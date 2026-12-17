import Link from "next/link";

export function AppNav() {
  return (
    <header className="app-header">
      <div className="nav-inner">
        <Link className="brand" href="/">
          ENCLAVE
        </Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link href="/">Today</Link>
          <Link href="/learn">Learn</Link>
          <Link href="/history">History</Link>
          <Link href="/publications">Archive</Link>
          <Link href="/calculator">Calculator</Link>
          <Link href="/forecaster">Forecaster</Link>
          <Link href="/install">Install</Link>
          <Link href="/evidence">Evidence</Link>
          <Link href="/methodology">Methodology</Link>
        </nav>
      </div>
    </header>
  );
}
