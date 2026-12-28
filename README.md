# Online Payment Gateway Simulation
KIET • CS311P • Project 39, Digital Payment Gateway Simulation

A local teaching sandbox for Ankit Kumar, Aryan, Atharva Gupta and Atharva Katiyar. Use fictional data only. No bank connections or settlement.

## Run
Install Node 24.2+ (tested on 26.13), clone the repository and run `npm start` at the root. Open http://127.0.0.1:4173 and keep that terminal running. No npm packages are needed. Use Ctrl+C to stop. Local data persists in lab.sqlite. The browser saves a test key per origin. Save it via My workspace before switching accounts. Rotation invalidates the old key. Keep this single-machine exercise on loopback.

Run `npm test` for isolated unit and integration tests and `npm run bench` for the in-memory load experiment. See [API](code/README.md).

![Payment lab](submission/dashboard.png)

## Practical index
- [Sessions 1–10 practical record](docs/practicals.md) includes feasibility, elicitation, narratives, design, runtime models and measured complexity.
- [Requirements](docs/Requirements-Report.md), [IEEE SRS](docs/OPGS_SRS_IEEE.docx), [team revision](docs/SRS_updated%20%281%29%20%281%29.docx), [UML exhibits](images), [manual catalogue](test/TEST_CASES.md).
- [Session 11 cases](submission/11.md), [12 testing](submission/12.md), [13 sprint board](submission/13.md), [14 review](submission/14.md), [15 demonstration](submission/15.md).
- [Submission folder with PDF reports, two PowerPoints and evidence](submission).

The SRS describes the target system. Session 14 identifies the boundaries of this implementation.
