# Firestore rules addendum (optional · not deployed)

The Stage 6 admin shell ships **without** touching `firestore.rules`. Everything it does — products,
collections, settings, orders, customers, coupons, custom payment methods, demo import — runs
against the predicates that are deployed today.

Three ideas from the plan need new data, and therefore new rules. They are documented here so the
owner can decide, not assumed:

| # | Feature | Needs | Why it is not shipped |
|---|---|---|---|
| 1 | **Design Requests** tab | a `designRequests` collection + rules | No such collection exists, so an admin list would always be empty and a customer form would fail closed |
| 2 | **Homepage Banners** tab | a `banners` collection + rules + storefront reads | Same; today the hero/campaign imagery lives in `settings/storeConfig` and already has an editor |
| 3 | **Ring size on orders** | `size` on cart/order items + rules | `OrderItem` keys are validated exactly; adding a field without deploying rules would break checkout |

## 1. Design requests

Proposed shape (customer creates, admin reads/updates status):

```js
match /designRequests/{requestId} {
  function isValidRequest(data) {
    return data.keys().hasAll([
      'userId', 'name', 'phone', 'email', 'brief', 'budgetPkr',
      'status', 'createdAt', 'updatedAt'
    ]) && data.keys().hasOnly([
      'userId', 'name', 'phone', 'email', 'brief', 'budgetPkr',
      'status', 'createdAt', 'updatedAt'
    ]) &&
    isNonEmptyString(data.name, 80) &&
    isNonEmptyString(data.phone, 32) &&
    isNonEmptyString(data.email, 160) &&
    isNonEmptyString(data.brief, 1200) &&
    data.budgetPkr is number && typeof(data.budgetPkr) == 'number' && data.budgetPkr >= 0 &&
    data.status in ['new', 'contacted', 'quoted', 'won', 'closed'] &&
    data.createdAt is timestamp && data.updatedAt is timestamp;
  }

  allow create: if isVerifiedUser() &&
    request.auth.uid == incoming().userId &&
    isValidRequest(incoming());
  allow read: if isAdmin() || request.auth.uid == resource.data.userId;
  allow update: if isAdmin();
  allow delete: if isAdmin();
}
```

Pair it with a form on `/bespoke` (currently a WhatsApp handoff, which needs no rules) and a read-only
list in a new admin tab.

## 2. Homepage banners

Only worth adding if banners must be scheduled/expired. Until then, `settings/storeConfig` already
carries `heroImage`, `featureCraftImage`, `featureLifestyleImage` and the campaign copy, all editable
from **Homepage & images**.

If scheduling is needed:

```js
match /banners/{bannerId} {
  allow read: if true;
  allow write: if isAdmin();
}
```

with a validated shape (`title`, `subtitle`, `imageUrl`, `href`, `startsAt`, `endsAt`, `active`,
`order`, `updatedAt`).

## 3. Ring size on order items

Today the PDP records the chosen size and appends it to the WhatsApp enquiry, but never writes it to
the cart or order.

To persist it:

1. add `size: string` (≤ 8 chars) to the checkout `items` payload;
2. extend the `orders/{orderId}/items` validator with `'size'` in both `hasAll` and `hasOnly`, plus
   `isNonEmptyString(data.size, 8)`;
3. render it in the receipt (admin orders + account tracking).

Step 2 must be deployed **before** the client change ships, otherwise every order write fails
validation.

---

**Status:** none of the above has been applied. Deploying these blocks is a separate, reversible
change that the owner should approve explicitly.
