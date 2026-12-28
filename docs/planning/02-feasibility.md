# 2. Problem and feasibility
A student building checkout needs to reproduce failed payments without spending money. A static success screen cannot show whether a retry creates another record or a second refund exceeds the balance. Provide a repeatable simulator where two merchants see separate data and a reviewer can follow a payment from request to final state.

Technical feasibility rests on Node HTTP, built-in SQLite and a browser. One local file avoids a database service and its synchronous writes limit concurrency. Operationally a lab user can run one command and choose a scenario without credentials from a bank. Losing the local key prevents access, so save it before switching. Existing machines cover the prototype with no transaction fees. Exclude settlement, disputes and live instruments. Acceptance requires an isolated duplicate retry, a blocked over-refund and history after reload.


[Practical index](../practicals.md)
