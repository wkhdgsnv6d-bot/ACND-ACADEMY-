import { seedAndReport } from "../src/db/seed";

const force = process.argv.includes("--force");
seedAndReport(force)
  .then(({ counts, total }) => {
    console.log("Seeded:", counts);
    console.log("Total rows touched:", total);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
