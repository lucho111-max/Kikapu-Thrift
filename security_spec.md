# Kikapu Thrift Firestore Security Specification

## 1. Data Invariants
1. **Catalog Integrity**: Every `/items/{itemId}` document must have `id == itemId`, `visibility == 'public'`, `status in ['available', 'sold']`, `priceKsh >= 100 && priceKsh <= 500000`, `sellerId == request.auth.uid` on creation, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
2. **Terminal Sale Locking**: Once an item reaches `status == 'sold'`, no further updates are allowed by buyers or sellers. Buyers can only transition an `'available'` item to `'sold'` while setting `buyerId == request.auth.uid` and only modifying `['status', 'buyerId', 'updatedAt']`.
3. **Private User Collections**: `/users/{userId}/saved/{itemId}` and `/users/{userId}/bag/{itemId}` can only be read, created, or deleted by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`), and must reference an existing `/items/{itemId}` document on creation.
4. **PII Isolation**: `/orders/{orderId}` stores `customerName`, `phone`, and `location`. Only the verified buyer (`buyerId == request.auth.uid`) can `get`, `list`, or `create` their own order documents. Orders are immutable (`allow update, delete: if false`).
5. **No Shadow Fields**: Every `create` enforces both `keys().hasAll(...)` and `keys().hasOnly(...)`, and every `update` enforces `affectedKeys().hasOnly(...)` inside an action branch wrapped by `isValidClothingItem(incoming())`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing (Item)**: Unauthenticated or unverified user creates `/items/kkp-999` with `sellerId: "victim-uid"`. -> `PERMISSION_DENIED`
2. **Shadow Field Injection**: Seller creates `/items/kkp-999` with an extra field `isVerified: true`. -> `PERMISSION_DENIED`
3. **Price Tampering**: Seller sets `priceKsh: -500` or `priceKsh: "free"`. -> `PERMISSION_DENIED`
4. **ID Poisoning**: Attacker targets `/items/..invalid..id..` or 1.5KB ID string. -> `PERMISSION_DENIED`
5. **Client Timestamp Spoofing**: Seller sends `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. -> `PERMISSION_DENIED`
6. **Unauthorized Seller Edit**: Non-owner user attempts to update `title` or `priceKsh` on another seller's item. -> `PERMISSION_DENIED`
7. **Terminal State Bypass**: Attacker attempts to revert a `'sold'` item back to `'available'`. -> `PERMISSION_DENIED`
8. **Orphaned Bag/Saved Write**: User attempts to write `/users/{uid}/bag/nonexistent-item` where `/items/nonexistent-item` does not exist. -> `PERMISSION_DENIED`
9. **Cross-User Saved Read**: User A attempts to read `/users/UserB/saved/kkp-101`. -> `PERMISSION_DENIED`
10. **PII Leak via Order List**: User A runs `list` on `/orders` without restricting to `buyerId == UserA.uid`. -> `PERMISSION_DENIED`
11. **Order Price Poisoning**: User creates `/orders/ord-1` with `totalKsh: 0` or invalid phone `"123"`. -> `PERMISSION_DENIED`
12. **Order Mutation**: User attempts to update `status` or delete `/orders/ord-1` after creation. -> `PERMISSION_DENIED`
