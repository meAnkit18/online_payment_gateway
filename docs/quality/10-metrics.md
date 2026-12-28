# 10. Metrics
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


These are baseline measurements. For the current tree use git ls-files modules src web and measure the files separately. The decision logic now lives in modules/refunds/index.js.


[Practical index](../practicals.md)
