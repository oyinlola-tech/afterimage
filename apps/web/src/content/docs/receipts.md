# Receipts

A receipt snapshots the deletion request's current status, scope, recorded deletion attempts, and complete verification-run history. The API creates a canonical payload, hashes it with SHA-256, signs it, and stores it with the deletion request. Reissuing with unchanged evidence returns the matching snapshot; new evidence creates a new receipt while retaining earlier receipts. It does not contain real provider deletion or retrieval-probe evidence; current verification observations are marked unreachable, and local simulation attempts are clearly identified in the payload.

## Issue and read a receipt

```sh
afterimage receipt issue <deletion-id>
afterimage receipt get <receipt-id>
```

Both commands support `--json`. The authenticated API routes are `POST /api/v1/receipts` and `GET /api/v1/receipts?receiptId=...`. A member needs receipt-issue or receipt-read permission for the corresponding operation.

## Integrity and limits

Configure valid `RECEIPT_SIGNING_KEY_ID` and `RECEIPT_SIGNING_SECRET` values together to enable receipt routes. The current signer is local HMAC, not AWS KMS. Reading a receipt checks that its digest matches its payload and that its signature verifies with the configured key. Changing the key can cause old receipts to fail signature verification. Missing or invalid settings leave the receipt routes unavailable without disabling other catalog routes.

A valid signature confirms payload integrity under the configured key. It does not prove physical erasure, provider execution, backup expiration, or that systems outside the recorded scope were checked. Receipts contain metadata and the scoped evidence payload, never source document contents.
