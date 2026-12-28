# 6. Class model
[Domain class diagram](diagrams/2-class-diagram.jpeg). A merchant owns many transactions. Each transaction selects one payment method and can accumulate multiple refunds. The target uses polymorphic payment methods. The lab maps these responsibilities to data and functions.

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


[Practical index](../practicals.md)
