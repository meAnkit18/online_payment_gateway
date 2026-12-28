# Verification
Run commands at the repository root. Each suite uses synthetic data.

| Command | Scope |
| --- | --- |
| npm run test:unit | Domain predicates and transitions |
| npm run test:integration | HTTP requests against an isolated SQLite repository |
| npm test | Both suites |
| npm run bench | Bounded load and stress profiles |

[Manual catalogue](TEST_CASES.md) includes planned SRS features. [Submission evidence](../submission) records the original lab run.
