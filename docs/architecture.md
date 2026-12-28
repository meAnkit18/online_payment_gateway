# How the modules work together

The application is a layered modular monolith. One Node process serves the browser and the API. Each layer has a separate responsibility, and the startup module supplies the repository to the application services.

```mermaid
flowchart TB
  Browser[Browser modules] -->|HTTP and JSON| Routes[HTTP routes]
  Routes --> Accounts[Workspace service]
  Routes --> Payments[Payment service]
  Payments --> Rules[Payment lifecycle]
  Rules --> Simulation[Simulation]
  Rules --> Refunds[Refunds]
  Payments --> Store[Repository interface]
  Accounts --> Store
  Store --> SQLite[(SQLite)]
```

## Trace a refund

1. [Transaction view](../web/transactions.js) shows the remaining balance and converts the requested refund into minor units. The [API client](../web/api.js) sends a POST with a retry key.
2. [HTTP routes](../src/http/routes.js) validate the request and call the [workspace service](../modules/workspaces/index.js) to identify the merchant and check the quota.
3. [Payment service](../modules/payments/index.js) finds the merchant's payment and checks for a previous response. An identical retry returns the stored result. Changing the request under the same key causes a conflict.
4. [Domain rules](../modules/refunds/index.js) allow a positive integer refund up to the remaining captured balance. For a 125,000 paise charge, refunding 25,000 leaves 100,000. Refunding that remainder closes the payment.
5. [SQLite repository](../src/infrastructure/sqlite.js) commits the updated payment and replay response together. The browser reloads the transaction list.

## Engineering principles

| Principle | Example | How to verify |
| --- | --- | --- |
| High cohesion | Each feature keeps its rules alongside its unit tests. | Run npm run test:unit. |
| Separation of concerns | SQL stays in the repository. The HTML, CSS and browser scripts live in web. | Review a change to a refund rule without editing the database schema. |
| Dependency injection | [Startup](../src/server.js) passes a repository into both services. | The integration suite starts the same application with an in-memory database. |
| Encapsulation | The router serves an explicit list of browser assets. | Backend files and the database stay outside the web directory. |
| Traceability | A requirement maps to a use case, implementation and test. | Follow F043 from [use cases](design/05-use-cases.md) to [unit](../modules/refunds/refund.test.js) and [integration](../test/integration/gateway.test.js) checks. |

## Reading the original lab evidence

The submitted reports and slides refer to the [original source layout](https://github.com/meAnkit18/online_payment_gateway/tree/79c5375). Their paths and measurements describe that version.

| Original path | Current location |
| --- | --- |
| code/server.js | src/server.js, src/http, modules and src/infrastructure |
| code/domain.js | modules/payments/lifecycle.js, modules/simulation, modules/refunds and modules/shared |
| code/index.html | web/ |
| docs/SRS.md and docs/Requirements-Report.md | docs/requirements/ |
| images/ and docs/*.puml | docs/design/diagrams/ and docs/design/sources/ |
| test/payment.test.js | modules/*/*.test.js and test/integration/ |
| test/load.js | test/performance/load.js |

[Practical index](practicals.md) · [Repository overview](../README.md)
