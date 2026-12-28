# 7. Interaction and activity
[Original sequence](diagrams/3-sequence-diagram.jpeg) and [activity](diagrams/4-activity-diagram.jpeg). These diagrams show the corresponding local workflow.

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


[Practical index](../practicals.md)
