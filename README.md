# Online Payment Gateway Simulation
KIET • CS311P • Project 39, Digital Payment Gateway Simulation

A local teaching sandbox for simulated payments. Use fictional data only. No bank connections or settlement.

## Team roles and module ownership

This proposed division of work gives each member one feature to maintain, test and demonstrate during the viva.

| Team member | Role | Module | Responsibilities |
| --- | --- | --- | --- |
| Ankit Kumar | Payment workflow developer | [Payments](modules/payments) | Validate orders, manage authorization, capture and cancellation, and verify that retries return the original payment ID. |
| Aryan | Refund workflow developer | [Refunds](modules/refunds) | Calculate the refundable balance, handle partial and full refunds, and test that excess refunds leave the balance and history unchanged. |
| Atharva Gupta | Simulation and testing engineer | [Simulation](modules/simulation) | Define test outcomes for approval, decline and timeout. Verify the fraud threshold and rejection of unknown scenarios. |
| Atharva Katiyar | Merchant access developer | [Workspaces](modules/workspaces) | Issue and rotate test keys, authenticate merchants, and verify that each workspace has separate records and request limits. |

All four members maintain the [shared validation and history helpers](modules/shared). Each owner updates their [module tests](modules/README.md) and runs `npm run test:integration` before merging changes that affect another feature.

## Run
Install Node 24.2+ (tested on 26.13), clone the repository and run `npm start` at the root. Open http://127.0.0.1:4173 and keep that terminal running. No npm packages are needed. Use Ctrl+C to stop. Local data persists in lab.sqlite. The browser saves a test key per origin. Save it via My workspace before switching accounts. Rotation invalidates the old key. Keep this single-machine exercise on loopback.

Run `npm test` for isolated unit and integration tests and `npm run bench` for the in-memory load experiment. See [API](docs/api/README.md).

## Demo workspace

New browsers start with 15 fictional orders. If you already have a workspace, select **Open demo**. Use **Back to my workspace** to return. Demo changes persist in SQLite across restarts. The browser remembers the workspace keys, so refreshing keeps the same orders.

- Open **COURSE-2413** to capture or cancel an authorization.
- Open **LAB-2414** to refund the remaining INR 1,000 of an INR 1,250 payment.
- Compare the two refunds on **SHOES-2412** with the timeout on **CAFE-2410**.

## Modular structure

```text
online_payment_gateway/
├── modules/                   Business features and unit tests
│   ├── demo/                  Fictional orders and event histories
│   ├── workspaces/            Merchant identity, keys and quotas
│   ├── payments/              Checkout, capture, cancellation and retries
│   ├── simulation/            Test outcomes and fraud threshold
│   ├── refunds/               Partial and full refunds
│   └── shared/                Validation and event history
├── src/                       Server and adapters
│   ├── server.js              Connect modules and start the server
│   ├── http/
│   │   └── routes.js          HTTP routes, static files and responses
│   └── infrastructure/
│       └── sqlite.js          Persistence and transactions
├── web/                       Browser
│   ├── index.html             Page structure
│   ├── styles.css             Responsive layout
│   ├── app.js                 Checkout and event wiring
│   ├── api.js                 HTTP client
│   ├── workspace.js           Account controls
│   ├── transactions.js        History, filters and receipts
│   └── ui.js                  Shared dialog and formatting helpers
├── test/
│   ├── integration/           HTTP and storage
│   ├── performance/           Load and stress
│   ├── fixtures/              Synthetic order data
│   └── helpers/               Test server and client
├── docs/
│   ├── planning/              Sessions 1–2
│   ├── requirements/          Sessions 3–4 and SRS
│   ├── design/                Sessions 5–9, UML diagrams and sources
│   ├── quality/               Session 10 metrics
│   └── api/                   HTTP reference
├── submission/                Sessions 11–15, reports and presentations
└── package.json               Start and verification commands
```

Browse the [feature modules](modules) or see the [architecture walkthrough](docs/architecture.md) for dependencies and a refund example.

![Payment lab](submission/dashboard.png)

## Practical index
- [Sessions 1–10 practical record](docs/practicals.md) includes feasibility, elicitation, narratives, design, runtime models and measured complexity.
- [Requirements](docs/requirements/Requirements-Report.md), [IEEE SRS](docs/requirements/OPGS_SRS_IEEE.docx), [team revision](docs/requirements/SRS_updated%20%281%29%20%281%29.docx), [UML exhibits](docs/design/diagrams), [manual catalogue](test/TEST_CASES.md).
- [Session 11 cases](submission/11.md), [12 testing](submission/12.md), [13 sprint board](submission/13.md), [14 review](submission/14.md), [15 demonstration](submission/15.md).
- [Submission folder with PDF reports, two PowerPoints and evidence](submission).

The SRS describes the target system. Session 14 identifies the boundaries of this implementation.
