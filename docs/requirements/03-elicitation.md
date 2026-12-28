# 3. Elicitation
[Stakeholders and requirements](Requirements-Report.md). The following is a simulated interview, not survey data.

- Analyst asks a merchant developer how a timeout should behave. The developer wants to retry the same request and receive the first ID. This motivates F-010.
- Analyst asks QA how to verify reversals. QA wants to see each refund and remaining amount on the original order. This motivates F-043–051.
- Questionnaire for a future lab trial asks which method the participant tested, how many minutes the first capture took, whether the participant could locate a failed order unaided and what made a status ambiguous.

Persona Mira is a first-time checkout developer with ten minutes before a demo. As Mira, I want to select a decline so that I can verify that capture disappears. Persona Dev is a QA reviewer comparing refunds. As Dev, I want to return 25 out of 100 so that I can verify that 76 is rejected and 75 closes the order. An administrator needs isolated records. A second workspace must see no first-workspace orders.


[Practical index](../practicals.md)
