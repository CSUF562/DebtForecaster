"use client";

import { useMemo, useState } from "react";
import { forecastDebtPath, type ForecastMode } from "../../src/forecast/freeForecaster";

function trillions(value: number): string {
  return `$${value.toFixed(2)}T`;
}

export function FreeForecaster({
  baselineDebt
}: {
  baselineDebt: number | null;
}) {
  const [hypotheticalDebt, setHypotheticalDebt] = useState(0);
  const startingDebt = baselineDebt ?? hypotheticalDebt;
  const [mode, setMode] = useState<ForecastMode>("debt-path");
  const [annualDeficit, setAnnualDeficit] = useState(2);
  const [annualChange, setAnnualChange] = useState(0);
  const [years, setYears] = useState(5);

  const result = useMemo(
    () =>
      forecastDebtPath({
        baselineDebt: startingDebt,
        baselineAnnualDeficit: annualDeficit,
        annualDeficitChangePercent: annualChange,
        years
      }),
    [startingDebt, annualDeficit, annualChange, years]
  );

  const final = result.points[result.points.length - 1];

  const metric = mode === "debt-path" ? "debt" : "annualDeficit";
  const max = Math.max(0, ...result.points.map(point => point[metric]));
  return (
    <div className="forecaster-layout">
      <div className="horizon-control" aria-label="Forecast display">
        <button type="button" aria-pressed={mode === "debt-path"} className={mode === "debt-path" ? "active" : ""} onClick={() => setMode("debt-path")}>Overall Debt Path</button>
        <button type="button" aria-pressed={mode === "deficit-path"} className={mode === "deficit-path" ? "active" : ""} onClick={() => setMode("deficit-path")}>Annual Deficit Path</button>
      </div>
      <section className="control-panel">
        {baselineDebt === null && <div className="control"><label htmlFor="hypothetical-debt">Hypothetical starting debt (trillions USD)</label><strong>{trillions(hypotheticalDebt)}</strong><input id="hypothetical-debt" type="range" min="0" max="100" step=".5" value={hypotheticalDebt} onChange={e=>setHypotheticalDebt(Number(e.target.value))} /></div>}
        <div className="control">
          <label htmlFor="deficit">Starting annual deficit (hypothetical)</label>
          <strong>{trillions(annualDeficit)}</strong>
          <input
            id="deficit"
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={annualDeficit}
            onChange={event => setAnnualDeficit(Number(event.target.value))}
          />
        </div>

        <div className="control">
          <label htmlFor="change">Annual deficit change</label>
          <strong>{annualChange.toFixed(1)}%</strong>
          <input
            id="change"
            type="range"
            min="-10"
            max="15"
            step="0.5"
            value={annualChange}
            onChange={event => setAnnualChange(Number(event.target.value))}
          />
        </div>

        <div className="horizon-control">
          <span>Horizon</span>
          {[1, 5, 10].map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={years === value}
              className={years === value ? "active" : ""}
              onClick={() => setYears(value)}
            >
              {value} year{value === 1 ? "" : "s"}
            </button>
          ))}
        </div>
      </section>

      <section className="forecast-output">
        <span className="claim-label modeled">modeled</span>
        <p className="forecast-number">{trillions(final[metric])}</p>
        <p className="asof">{mode === "debt-path" ? `Modeled debt after ${years} year${years === 1 ? "" : "s"}` : `Modeled annual deficit in year ${years}`}</p>

        <div className="forecast-bars" aria-label={mode === "debt-path" ? "Modeled debt path" : "Modeled annual deficit path"}>
          {result.points.map(point => {
            const width = max === 0 ? 0 : (point[metric] / max) * 100;

            return (
              <div className="forecast-row" key={point.year}>
                <span>Year {point.year}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${width}%` }} />
                </div>
                <strong>{trillions(point[metric])}</strong>
              </div>
            );
          })}
        </div>
        <p className="asof">Starting debt: {trillions(startingDebt)} · Ending debt: {trillions(final.debt)} · Final-year deficit: {trillions(final.annualDeficit)}</p>
        <button className="action-button" type="button" onClick={() => {setHypotheticalDebt(0);setAnnualDeficit(2);setAnnualChange(0);setYears(5);setMode("debt-path");}}>Reset assumptions</button>
      </section>

      <section className="assumptions-card">
        <p className="eyebrow">MODEL BOUNDARY</p>
        <h2>What this does not know</h2>
        <ul>
          {result.assumptions.map(assumption => (
            <li key={assumption}>{assumption}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
