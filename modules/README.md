# Feature modules

Each feature exposes its public functions through index.js and keeps its unit tests in the same directory. Run npm run test:unit from the repository root or use the commands below to demonstrate one feature at a time.

| Feature | Responsibility | Test command |
| --- | --- | --- |
| [Workspaces](workspaces) | Issue and rotate merchant keys, authenticate requests and enforce per-merchant quotas. | node --test modules/workspaces/workspaces.test.js |
| [Payments](payments) | Create and read orders, handle retries and control capture and cancellation. | node --test modules/payments/payment.test.js |
| [Simulation](simulation) | Map a fictional scenario and amount to an authorization, failure or expiry. | node --test modules/simulation/simulation.test.js |
| [Refunds](refunds) | Validate the remaining balance and record partial or final refunds. | node --test modules/refunds/refund.test.js |

[Shared helpers](shared) provide validation and event recording. The [server](../src/server.js) connects the features to HTTP and SQLite. Only the payment and workspace services need repository access.

For a live example, follow the [refund walkthrough](../docs/architecture.md#trace-a-refund).
