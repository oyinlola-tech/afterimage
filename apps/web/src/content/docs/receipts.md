# Receipts

A receipt is designed to summarize one deletion request and its evidence. A code-level command can canonicalize and sign in-memory checks, but no receipt API, durable receipt store, KMS signer, or download workflow is available yet.

## What a receipt contains

- Request ID, project and a reference to the source identity
- The policy and legal hold decision
- Every system in scope, the attempts made and the provider response for each
- Every verification check, with method, path, time and result
- Exceptions: failed, unsupported and excluded systems
- Stated limitations, including whether physical erasure was assessed

## Getting a receipt

```sh
afterimage receipt DEL-0142
afterimage receipt DEL-0142 --output receipt-DEL-0142.json
```

In the dashboard, open the request and choose **Receipt**.

## Format

Receipts use a canonical, versioned JSON payload (`afterimage.receipt.v1`). Keys and checks are sorted so that the same evidence always produces the same bytes.

## Signatures

When signing is enabled, the receipt includes the algorithm and key identifier. A valid signature shows that the receipt has not changed since it was issued. It does not show that systems outside the receipt’s scope were checked.

## Sharing

Receipts are restricted to your organization and the people you authorize. They never include document contents.
