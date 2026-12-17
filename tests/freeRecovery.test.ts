import assert from "node:assert/strict";
import test from "node:test";
import { calculateDebt } from "../src/fiscal/calculator.js";
import { forecastDebtPath } from "../src/forecast/freeForecaster.js";
import { normalizeTreasuryDebtRow, selectPublishableHistory } from "../src/fiscal/debt.js";
test("calculator preserves cents across large debt totals and signed change", () => {
  assert.deepEqual(calculateDebt("30000000000000.01", "8000000000000.02", "38000000000000.04"), {total:"$38,000,000,000,000.03",change:"-$0.01"});
  assert.throws(()=>calculateDebt("1.001","0"));
  assert.throws(()=>calculateDebt("NaN","0"));
});
test("forecast rejects nonfinite inputs and invalid deficit rates", () => {
  const input={baselineDebt:38,baselineAnnualDeficit:2,annualDeficitChangePercent:0,years:5};
  assert.throws(()=>forecastDebtPath({...input,baselineDebt:NaN}));
  assert.throws(()=>forecastDebtPath({...input,annualDeficitChangePercent:-101}));
  assert.equal(forecastDebtPath({...input,annualDeficitChangePercent:10,years:1}).points[0].annualDeficit,2);
  assert.equal(forecastDebtPath({...input,years:10}).points[9].debt,58);
});
test("latest retrieval wins for same-date revisions, without mutating evidence history",()=>{
  const row={record_date:"2026-09-17",debt_held_public_amt:"10.00",intragov_hold_amt:"2.00",tot_pub_debt_out_amt:"12.00"};
  const old=normalizeTreasuryDebtRow(row,new Date("2026-09-18"));
  const updated=normalizeTreasuryDebtRow({...row,debt_held_public_amt:"11.00",tot_pub_debt_out_amt:"13.00"},new Date("2026-09-19"));
  const history=[old,updated];
  assert.deepEqual(selectPublishableHistory(history),[updated]);
  assert.equal(history.length,2);
});
