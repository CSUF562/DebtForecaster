import { getDebtSnapshot } from "../src/application/debtSnapshot.js";
import { getContextSnapshot } from "../src/application/contextSnapshot.js";
import { buildDailyAccountingBrief } from "../src/application/dailyBrief.js";
import { getPostgresDailyPublicationRepository } from "../src/storage/postgresDailyPublicationRepository.js";
import { fetchRecentDebtObservations } from "../src/fiscal/debt.js";
import {
  getPostgresDebtRepository,
  getDatabasePool,
  recordIngestionRun
} from "../src/storage/postgresDebtRepository.js";

async function main() {
  const startedAt = new Date();
  const repository = getPostgresDebtRepository();

  let received = 0;
  let inserted = 0;
  let duplicates = 0;
  let rejected = 0;

  try {
    const observations = await fetchRecentDebtObservations({ pageSize: 45 });
    received = observations.length;

    for (const observation of observations) {
      if (observation.validationStatus === "fail") {
        rejected += 1;
        continue;
      }

      const result = await repository.save(observation);

      if (result === "inserted") inserted += 1;
      else duplicates += 1;
    }

    if (received === 0 || rejected === received) throw new Error("No validated Treasury observations received");
    const completedAt = new Date();
    const status = rejected > 0 ? "partial" : "success";

    await recordIngestionRun({
      sourceDataset: "Debt to the Penny",
      startedAt: startedAt.toISOString(),
      completedAt: completedAt.toISOString(),
      status,
      recordsReceived: received,
      recordsInserted: inserted,
      recordsRejected: rejected,
      errorMessage: null,
      adapterVersion: "1.0.0"
    });

    console.log(
      JSON.stringify(
        {
          source: "Debt to the Penny",
          received,
          inserted,
          duplicates,
          rejected,
          status,
          completedAt: completedAt.toISOString()
        },
        null,
        2
      )
    );
  } catch (error) {
    const completedAt = new Date();
    const message =
      error instanceof Error ? error.message : "Unknown ingestion failure";

    try {
      await recordIngestionRun({
        sourceDataset: "Debt to the Penny",
        startedAt: startedAt.toISOString(),
        completedAt: completedAt.toISOString(),
        status: "failed",
        recordsReceived: received,
        recordsInserted: inserted,
        recordsRejected: rejected,
        errorMessage: message,
        adapterVersion: "1.0.0"
      });
    } catch (auditError) {
      console.error("Failed to persist ingestion audit record:", auditError);
    }

    throw error;
  }
}

async function publishDailyBrief() {
  const snapshot = await getDebtSnapshot();
  if (snapshot.dataSource !== "database" || !snapshot.latest || !snapshot.publication.canPresentAsCurrent) {
    throw new Error("Daily publication requires a current persisted Treasury observation.");
  }
  const context = await getContextSnapshot(snapshot.latest.recordDate, { persist: true });
  const brief = buildDailyAccountingBrief(snapshot.history, context.items);
  if (brief.publicationStatus !== "publishable") throw new Error("ERC13 or insufficient history blocked publication.");
  const result = await getPostgresDailyPublicationRepository().save(snapshot.latest.recordDate, brief);
  console.log(JSON.stringify({ publication: result.status, date: snapshot.latest.recordDate, id: brief.publicationId }));
}

main().then(publishDailyBrief).catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => { if (process.env.DATABASE_URL) await getDatabasePool().end(); });
