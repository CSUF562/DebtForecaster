"use client";
import { useState } from "react";
import { calculateDebt } from "../../src/fiscal/calculator";

export function Calculator({ initial }: { initial: { publicDebt: string; intragov: string; prior: string } }) {
  const [publicDebt, setPublicDebt] = useState(initial.publicDebt);
  const [intragov, setIntragov] = useState(initial.intragov);
  const [prior, setPrior] = useState(initial.prior);
  let result: ReturnType<typeof calculateDebt> | null = null;
  let error = "";
  try { result = calculateDebt(publicDebt, intragov, prior); }
  catch (e) { error = e instanceof Error ? e.message : "Invalid amount"; }
  const edited = publicDebt !== initial.publicDebt || intragov !== initial.intragov || prior !== initial.prior;
  return <div className="forecaster-layout">
    <div className="control-panel">
      <label className="control">Debt held by the public (USD)<input inputMode="decimal" value={publicDebt} onChange={e=>setPublicDebt(e.target.value)} /></label>
      <label className="control">Intragovernmental holdings (USD)<input inputMode="decimal" value={intragov} onChange={e=>setIntragov(e.target.value)} /></label>
      <label className="control">Previous total debt (USD, optional)<input inputMode="decimal" value={prior} onChange={e=>setPrior(e.target.value)} /></label>
    </div>
    <section className="forecast-output" aria-live="polite">
      <span className="claim-label modeled">{edited ? "User-entered scenario" : initial.publicDebt ? "Derived from Treasury inputs" : "User-entered scenario"}</span>
      {result ? <><p className="calculator-total">{result.total}</p><p>Total debt = public debt + intragovernmental holdings</p>{result.change !== null && <p>Change from previous total: <strong>{result.change}</strong></p>}</> : <p role="alert">{error}</p>}
      <button className="action-button" type="button" onClick={()=>{setPublicDebt(initial.publicDebt);setIntragov(initial.intragov);setPrior(initial.prior);}}>Reset inputs</button>
    </section>
    <p className="boundary">Calculations use exact integer cents. A change in debt is not the same as the federal budget deficit. Editing any input creates a hypothetical calculation, not an official Treasury figure.</p>
  </div>;
}
