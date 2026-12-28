# 8. Design analysis
Top-down decomposition starts with checkout, then separates validation, state changes and persistence. Bottom-up design starts with the refundable predicate, exercises equality and invalid amounts and composes it into update. Domain functions have high cohesion around lifecycle rules and no SQL dependency. The HTTP adapter couples authorization and queries, so a schema change touches routes. Extracting a repository would isolate that change. The browser duplicates scenario labels, risking drift. A shared catalogue would remove this coupling.

Function-oriented design keeps one transition routine easy to test. In the target object model a PaymentMethod strategy would own channel-specific validation. A factory could select that strategy and an observer could dispatch committed events. The current channels share one simulation rule set, so adding separate classes now would duplicate logic.


The modular revision extracts the SQLite repository into src/infrastructure/sqlite.js. See the [current module map](../architecture.md).

[Practical index](../practicals.md)
