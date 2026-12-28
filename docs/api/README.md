# Loopback API
From repository root run npm start. Base URL http://127.0.0.1:4173/v1/. Send JSON with Content-Type application/json.

1. POST merchants with {} to obtain a test key. Add Authorization: Bearer <key> to subsequent requests. POST rotate with {} replaces that workspace key.
2. POST payments with Idempotency-Key set to a fresh UUID and the following body.
```json
{"reference":"DEMO-1","amount":125000,"currency":"INR","method":"UPI","scenario":"Success","manual":true}
```
3. GET payments or payments/{id}. POST payments/{id} with a fresh Idempotency-Key and {"action":"capture"} or {"action":"cancel"} for an authorization. After capture use {"action":"refund","amount":25000}. All API amounts are integer minor units. Each retry must reuse the key and exact request bytes. A replay returns the original response, so refresh to obtain current state.

Currency INR or USD. Methods Card, UPI or Net banking. Scenario choices are in index.html and apply to any method for testing. Each key allows 200 authenticated requests per fixed minute window starting at first use, shared across rotation. 401 means invalid key, 404 unknown or inaccessible payment, 409 conflicting operation, 422 invalid fields and 429 quota reached.
