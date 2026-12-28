# 5. Use cases
[Use case source](sources/use-case-diagram.puml) and [diagram](diagrams/uml_use_case_diagram.png).

|Use case and actor|Precondition and trigger|Main flow and postcondition|Exception|
|---|---|---|---|
|UC1 Merchant creates payment|Active key, submit order|Validate minor units, simulate, store ID and show history|Invalid amount returns 422 before storage|
|UC2 Merchant resolves hold|Authorized order, select Capture|Record capture and enable refunds|Cancel ends the order and blocks capture|
|UC3 QA tests refund|Captured order, enter amount|Check balance and record refund event. Zero remainder closes order|Over-refund returns 409 without mutation|
|UC4 Developer retries|Previous submission, reuse key|Return saved result and retain one record|Changed body returns 409|


[Practical index](../practicals.md)
