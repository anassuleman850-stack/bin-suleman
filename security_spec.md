# Security Specification — Ashraf Jewellers

## 1. Data Invariants
1. **Admin Authority**: Only verified admins (`request.auth.token.email_verified == true` and either matching the bootstrapped owner email or present in `/admins/{uid}`) may mutate `/settings`, `/collections`, `/products`, `/coupons`, `/admins`, or update order/payment statuses on `/orders/{orderId}`.
2. **PII Isolation**: Customer PII (`email`, `phone`, `address`, `city`, `postalCode`) is strictly isolated in `/users/{userId}/private/info` and `/orders/{orderId}`. Neither collection permits unauthenticated or cross-user reads/lists.
3. **No Self-Assigned Roles**: `/users/{userId}` has no `role` or `isAdmin` field; users cannot escalate privileges or write to `/admins`.
4. **Order Integrity & Atomicity**: An order in `/orders/{orderId}` can only be created by a verified signed-in user with `userId == request.auth.uid`, `orderStatus == 'placed'`, server timestamps (`request.time`), and valid `/orders/{orderId}/items/{itemId}` line items checked via `existsAfter()`.
5. **Terminal State Locking**: Orders with `orderStatus` in `['delivered', 'cancelled']` are locked against customer modification; only admins can update order or payment statuses.
6. **Coupon Enumeration Guard**: `/coupons/{couponCode}` permits single-document `get` by exact code for checkout validation while forbidding `list` to non-admins.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Write**: Anonymous/unauthenticated `SET /products/fake-1` -> Denied (`isAdmin()` fails).
2. **Non-Admin Gold Rate Tampering**: Signed-in shopper attempts `UPDATE /settings/storeConfig` with `{ rate22k: 1 }` -> Denied (`isAdmin()` fails).
3. **Self-Privilege Escalation**: Signed-in shopper attempts `SET /admins/{ownUid}` -> Denied (`isAdmin()` required).
4. **Shadow Field Injection on User**: Shopper writes `/users/{uid}` with `{ uid, displayName, isAdmin: true, createdAt, updatedAt }` -> Denied (`keys().hasOnly(...)` blocks `isAdmin`).
5. **Cross-User PII Read**: Shopper A attempts `GET /users/{shopperB}/private/info` -> Denied (`isOwner(userId) || isAdmin()`).
6. **Blanket Order List Scraping**: Shopper A attempts `LIST /orders` without `where('userId', '==', shopperA.uid)` -> Denied (`resource.data.userId == request.auth.uid || isAdmin()`).
7. **Order Identity Spoofing**: Shopper A attempts `CREATE /orders/ord1` with `userId: shopperB.uid` -> Denied (`incoming().userId == request.auth.uid`).
8. **Order Initial Status Bypass**: Shopper attempts `CREATE /orders/ord1` with `orderStatus: 'delivered'` -> Denied (`incoming().orderStatus == 'placed'`).
9. **Client Timestamp Forgery**: Shopper creates `/orders/ord1` with backdated `createdAt` (`createdAt != request.time`) -> Denied (`Temporal Integrity`).
10. **Orphaned Order Item**: Shopper creates `/orders/nonexistent/items/i1` without an atomic parent order write -> Denied (`existsAfter(/databases/$(database)/documents/orders/$(orderId))`).
11. **Coupon Enumeration**: Non-admin executes `LIST /coupons` -> Denied (`allow list: if isAdmin()`).
12. **Path ID Poisoning**: Attacker writes `/users/{1500-char-junk}/private/info` -> Denied (`isValidId()` enforces `<= 128` and `^[a-zA-Z0-9_-]+$`).
