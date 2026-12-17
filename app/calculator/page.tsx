import { getDebtSnapshot } from "../../src/application/debtSnapshot";
import { Calculator } from "./Calculator";
export const dynamic = "force-dynamic";
export default async function CalculatorPage() {
  const snapshot = await getDebtSnapshot().catch(() => null);
  const latest = snapshot?.latest;
  const prior = snapshot?.history.find(row=>row.recordDate === snapshot.trends.previous?.priorRecordDate);
  return <main className="shell"><section className="hero"><p className="eyebrow">FREE CALCULATOR</p><h1>National Debt Calculator</h1><p className="asof">{latest ? `Treasury baseline: ${latest.recordDate} · ${snapshot?.freshness?.status}. Previous observation: ${prior?.recordDate ?? "unavailable"}.` : "Official baseline unavailable. Enter your own hypothetical values below."}</p></section><section className="what-changed"><Calculator initial={{publicDebt:latest?.debtHeldByPublic??"",intragov:latest?.intragovernmentalHoldings??"",prior:prior?.totalPublicDebtOutstanding??""}} /></section></main>;
}
