# 9. Architecture and state
[Target components](diagrams/6-component-diagram.jpeg) and [deployment](diagrams/7-deployment-diagram.jpeg). The local client and server communicate over loopback. The server commits both the serialized payment and retry response in one transaction. A conceptual webhook microservice could read a transactional outbox and retry independently of checkout.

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


[Practical index](../practicals.md)
