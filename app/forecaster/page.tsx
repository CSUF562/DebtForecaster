import { getDebtSnapshot } from "../../src/application/debtSnapshot";
import { FreeForecaster } from "./FreeForecaster";

export const dynamic = "force-dynamic";

function toTrillions(value: string): number {
  return Number(value) / 1_000_000_000_000;
}

export default async function ForecasterPage() {
  const snapshot = await getDebtSnapshot().catch(() => null);

  if (!snapshot?.latest) {
    return (
      <main className="shell">
        <section className="hero">
          <p className="eyebrow">FREE FORECASTER</p>
          <h1>Scenario modeling unavailable</h1>
          <p className="status warning">
            A validated Treasury baseline is unavailable. The controls below use a hypothetical starting debt, not an official observation.
          </p>
        </section>
        <section className="what-changed"><FreeForecaster baselineDebt={null} /></section>
      </main>
    );
  }

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">FREE FORECASTER</p>
        <h1>Explore a debt path</h1>
        <p className="asof">
          Start from the latest validated Treasury debt observation, then change one simple assumption at a time.
        </p>
      </section>

      <p className="asof">Treasury baseline: {snapshot.latest.recordDate} · {snapshot.dataSource} · {snapshot.freshness?.status}. Starting deficit is an editable assumption, not a Treasury observation.</p>
      {!snapshot.publication.canPresentAsCurrent && <p className="status warning">Historical baseline only — no current validated debt is available.</p>}
      <section className="what-changed">
        <FreeForecaster
          baselineDebt={toTrillions(snapshot.latest.totalPublicDebtOutstanding)}
        />
      </section>
    </main>
  );
}
