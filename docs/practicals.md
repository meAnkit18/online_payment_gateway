# CS311P practical record
Online Payment Gateway Simulation • Ankit Kumar, Aryan, Atharva Gupta and Atharva Katiyar

## 1. Git and project setup
Project 39 in the supplied list concerns digital payment simulation. The team uses [GitHub](https://github.com/meAnkit18/online_payment_gateway) to connect analysis, design, implementation, verification and maintenance. Baseline 5a10859 contained documents and diagrams but no executable gateway. Use git clone with the repository URL, git switch -c lab-change, git diff, git add followed by the changed paths, git commit and git push -u origin lab-change. Review the diff and rerun tests before merging. Compare 82e4896 and aabaa55 with git log --stat to separate product and test changes.

## 2. Problem and feasibility
A student building checkout needs to reproduce failed payments without spending money. A static success screen cannot show whether a retry creates another record or a second refund exceeds the balance. Provide a repeatable simulator where two merchants see separate data and a reviewer can follow a payment from request to final state.

Technical feasibility rests on Node HTTP, built-in SQLite and a browser. One local file avoids a database service and its synchronous writes limit concurrency. Operationally a lab user can run one command and choose a scenario without credentials from a bank. Losing the local key prevents access, so save it before switching. Existing machines cover the prototype with no transaction fees. Exclude settlement, disputes and live instruments. Acceptance requires an isolated duplicate retry, a blocked over-refund and history after reload.

## 3. Elicitation
[Stakeholders and requirements](Requirements-Report.md). The following is a simulated interview, not survey data.

- Analyst asks a merchant developer how a timeout should behave. The developer wants to retry the same request and receive the first ID. This motivates F-010.
- Analyst asks QA how to verify reversals. QA wants to see each refund and remaining amount on the original order. This motivates F-043–051.
- Questionnaire for a future lab trial asks which method the participant tested, how many minutes the first capture took, whether the participant could locate a failed order unaided and what made a status ambiguous.

Persona Mira is a first-time checkout developer with ten minutes before a demo. As Mira, I want to select a decline so that I can verify that capture disappears. Persona Dev is a QA reviewer comparing refunds. As Dev, I want to return 25 out of 100 so that I can verify that 76 is rejected and 75 closes the order. An administrator needs isolated records. A second workspace must see no first-workspace orders.

## 4. Requirements baseline
[IEEE document](OPGS_SRS_IEEE.docx) and [searchable specification](SRS.md) define actors, interfaces, constraints, functional and quality requirements. Use the functional groups from Requirements-Report.md as trace identifiers. See [review](../submission/14.md) for implementation differences.

## 5. Use cases
[Use case source](use-case-diagram.puml) and [diagram](../images/uml_use_case_diagram.png).

|Use case and actor|Precondition and trigger|Main flow and postcondition|Exception|
|---|---|---|---|
|UC1 Merchant creates payment|Active key, submit order|Validate minor units, simulate, store ID and show history|Invalid amount returns 422 before storage|
|UC2 Merchant resolves hold|Authorized order, select Capture|Record capture and enable refunds|Cancel ends the order and blocks capture|
|UC3 QA tests refund|Captured order, enter amount|Check balance and record refund event. Zero remainder closes order|Over-refund returns 409 without mutation|
|UC4 Developer retries|Previous submission, reuse key|Return saved result and retain one record|Changed body returns 409|

## 6. Class model
[Domain class diagram](../images/2-class-diagram.jpeg). A merchant owns many transactions. Each transaction selects one payment method and can accumulate multiple refunds. The target uses polymorphic payment methods. The lab maps these responsibilities to data and functions.

```mermaid
classDiagram
 Merchant "1" --> "*" Payment : owns
 Payment "1" *-- "1..*" Event
 Merchant "1" --> "*" Request : remembers
 class Merchant {
  int id
  string hash
  rotate()
 }
 class Payment {
  string id
  int amount
  int refunded
  string status
  create()
  update()
 }
 class Event {
  string status
  int amount
  string time
 }
 class Request {
  string key
  string bodyHash
  string result
 }
```

## 7. Interaction and activity
[Original sequence](../images/3-sequence-diagram.jpeg) and [activity](../images/4-activity-diagram.jpeg). These diagrams show the corresponding local workflow.

```mermaid
sequenceDiagram
 actor Merchant
 Merchant->>Browser: Submit manual payment
 Browser->>API: POST /v1/payments with key
 API->>SQLite: Look up request
 alt Known identical request
 SQLite-->>API: Stored response
 API-->>Browser: 200 original result
 else New request
 API->>Domain: Validate and authorize
 Domain-->>API: Payment with history
 API->>SQLite: Commit payment and replay result
 API-->>Browser: 201 authorized
 end
 Browser-->>Merchant: Show receipt
```

```mermaid
flowchart TD
 A[Submit] --> B{Valid?}
 B -->|No| C[Reject input]
 B -->|Yes| D{Outcome}
 D -->|Timeout| E[Expired]
 D -->|Decline or block| F[Failed]
 D -->|Success| G[Authorize]
 G --> H{Capture?}
 H -->|Cancel| I[Cancelled]
 H -->|Yes| J[Captured]
 J --> K{Refund amount valid?}
 K -->|No| J
 K -->|Yes| L[Record refund]
 L -->|Balance remains| J
 L -->|Zero| M[Refunded]
```

## 8. Design analysis
Top-down decomposition starts with checkout, then separates validation, state changes and persistence. Bottom-up design starts with the refundable predicate, exercises equality and invalid amounts and composes it into update. Domain functions have high cohesion around lifecycle rules and no SQL dependency. The HTTP adapter couples authorization and queries, so a schema change touches routes. Extracting a repository would isolate that change. The browser duplicates scenario labels, risking drift. A shared catalogue would remove this coupling.

Function-oriented design keeps one transition routine easy to test. In the target object model a PaymentMethod strategy would own channel-specific validation. A factory could select that strategy and an observer could dispatch committed events. The current channels share one simulation rule set, so adding separate classes now would duplicate logic.

## 9. Architecture and state
[Target components](../images/6-component-diagram.jpeg) and [deployment](../images/7-deployment-diagram.jpeg). The local client and server communicate over loopback. The server commits both the serialized payment and retry response in one transaction. A conceptual webhook microservice could read a transactional outbox and retry independently of checkout.

```mermaid
flowchart LR
 UI[Browser dashboard] -->|JSON| API[HTTP and merchant guard]
 API --> D[Domain functions]
 API --> DB[(SQLite)]
 DB -. proposed outbox .-> W[Future webhook worker]
```

```mermaid
stateDiagram-v2
 [*] --> created
 created --> pending
 pending --> failed
 pending --> expired
 pending --> authorized
 authorized --> cancelled
 authorized --> captured
 captured --> captured : partial refund
 captured --> refunded : balance exhausted
```

A decline occurs before authorization. The original state image's decline after capture does not apply to this implementation.

## 10. Metrics
The three runtime files at 82e4896 contain 191 physical lines including HTML and CSS. Reproduce with PowerShell Get-Content code/*.js,code/index.html piped to Measure-Object. Formatting affects this value.

For the return expression in refundable, count strict equality, logical AND, the integer-check call, greater-than and less-than-or-equal as five distinct operators. AND occurs three times, giving N1 = 7. Operands state, 'captured', value, 0 and left give five distinct operands and N2 = 7 because value occurs three times. Ignore punctuation. Vocabulary = 10, length = 14, volume = 14 log2(10) = 46.51 bits, difficulty = (5/2)(7/5) = 3.5, effort = 162.77 Halstead units.

```mermaid
flowchart LR
 S[Start] --> A{Captured?}
 A -->|Yes| B{Safe integer?}
 B -->|Yes| C{Positive?}
 C -->|Yes| D{Within balance?}
 A -->|No| F[False]
 B -->|No| F
 C -->|No| F
 D -->|No| F
 D -->|Yes| T[True]
 T --> E[Exit]
 F --> E
```

Eight nodes and eleven edges give V(G) = 11 − 8 + 2 = 5. Each short-circuit rejection plus the valid path requires an independent test.

Estimated unadjusted function points assume average complexity. Six inputs (workspace creation, rotation, payment, capture, cancellation and refund) × 4, one derived dashboard summary × 5, two inquiries (list and detail) × 4 and two internal logical files (merchant and payment including events) × 10 give 57 UFP. External files contribute zero. The retry cache is technical storage. This estimate lacks formal data-element counts and is unsuitable for costing.
