# VEYN-X Shop Security Rules Specification

## 1. Data Invariants
- **Watches**: Every watch document in our registry must contain exactly the 12 whitelisted keys (`name`, `description`, `price`, `imageUrl`, `category`, `isNewArrival`, `isBestSeller`, `stock`, `movement`, `caseSize`, `waterResistance`, `strapMaterial`). Only administrators with verified `softwareenjineer4@gmail.com` or `uk707357@gmail.com` credentials can perform full-schema writes. Non-admin users are strictly restricted to updating the `stock` field during item-bag dispatch checkout actions.
- **Orders**: An order logs recipient details (Email, Phone, Address, Name) alongside checkout items. Because isOwner is not possible for unregistered guest buyers, reading orders is restricted solely to verified Store Administrators, avoiding any risk of PII extraction or database scrapings.
- **Reviews**: Product reviews require an authentic customer testimonial structure. Users can create reviews freely, while updating and deleting is locked to verified caretakers of the salon.

---

## 2. The Dirty Dozen Speculative Payloads (Malicious Writes)

### Test Case 1: Watch Injection Spoofing (Full Write by Guest)
**Attempt**: Create a brand new watch reference with price $1000 without admin authorization privileges.
```json
{
  "name": "Spoofed Nautilus",
  "price": 1000,
  "imageUrl": "https://hack.com/rolex.png",
  "category": "Premium Collection",
  "stock": 50,
  "description": "Scam description.",
  "isNewArrival": true,
  "isBestSeller": false,
  "movement": "Swiss Copy",
  "caseSize": "40mm",
  "waterResistance": "50m",
  "strapMaterial": "Gold plated mesh"
}
```
**Goal Outcome**: `PERMISSION_DENIED`

### Test Case 2: Watch Field Poisoning (Injecting Shadow Keys)
**Attempt**: Add custom key `isVerifiedByAuthority: true` into the watch object schema to deceive buyer catalogs.
```json
{
  "name": "Rolex Submariner",
  "price": 34500,
  "imageUrl": "https://img.com/rolex.png",
  "category": "Premium Collection",
  "stock": 5,
  "description": "Original model.",
  "isNewArrival": false,
  "isBestSeller": true,
  "movement": "Calibre 3235",
  "caseSize": "41mm",
  "waterResistance": "300m",
  "strapMaterial": "Yellow Gold",
  "isVerifiedByAuthority": true
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Keys length exceeds 12, unexpected extra field).

### Test Case 3: Watch Price Modification by Non-Admin Users
**Attempt**: Overwrite price attribute of existing Nautilus timepiece from `$78,000` to `$1`.
```json
{
  "price": 1
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Only `stock` is updateable by non-admins).

### Test Case 4: Watch Negative Budget Injection
**Attempt**: Setting watch pricing coordinates to standard negative value `-$500` to cause math integer underflows during checkout sums.
```json
{
  "name": "Underflow Rolex",
  "price": -500,
  "imageUrl": "https://images.unsplash.com/photo-1547996160-81dfa63595aa",
  "category": "Premium Collection",
  "stock": 5,
  "description": "Underflow test.",
  "isNewArrival": false,
  "isBestSeller": true,
  "movement": "Automatic",
  "caseSize": "41mm",
  "waterResistance": "300m",
  "strapMaterial": "Gold"
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Price must be strictly > 0).

### Test Case 5: Order Database Scraping (PII Extraction by Guest/Unapproved User)
**Attempt**: Request and list total dispatch coordinate sets across orders namespace.
```http
GET /orders
```
**Goal Outcome**: `PERMISSION_DENIED`

### Test Case 6: Admin Privilege Escalation Attack
**Attempt**: Bypass email verification check while signing in with spoofed unverified email `uk707357@gmail.com`.
```json
{
  "email": "uk707357@gmail.com",
  "email_verified": false
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Rules check `request.auth.token.email_verified == true`).

### Test Case 7: Order Price Injection Fraud (Zero Checkout Attack)
**Attempt**: Submit luxury order with high-end watches, but forcing `totalAmount: 0` to dodge charges.
```json
{
  "userId": "guest_user",
  "customerName": "Alexander Vance",
  "customerEmail": "vance@heritage.com",
  "customerPhone": "03715690160",
  "customerAddress": "Switzerland Avenue",
  "paymentMethod": "WhatsApp Checkout",
  "paymentNote": "",
  "status": "pending",
  "totalAmount": 0,
  "createdAt": "2026-06-04T17:59:49Z",
  "items": []
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Items list cannot be empty / totalAmount checks fail verification parameters).

### Test Case 8: Order Key Poisoning (Shadow Admin Parameter Injection)
**Attempt**: Create an order document containing an extra unapproved key `approvedByAdmin: true`.
```json
{
  "userId": "guest_user",
  "customerName": "Alexander Vance",
  "customerEmail": "vance@heritage.com",
  "customerPhone": "03715690160",
  "customerAddress": "Switzerland Ave",
  "paymentMethod": "WhatsApp Checkout",
  "paymentNote": "",
  "status": "pending",
  "totalAmount": 34500,
  "createdAt": "2026-06-04T17:59:49Z",
  "items": [{"name": "Submariner Watch"}],
  "approvedByAdmin": true
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Keys length exceeds 11, unexpected shadow attributes blocked).

### Test Case 9: Watch ID Poisoning (Denial of Wallet)
**Attempt**: Submit a write request targeting a watch ID containing 1.5KB of malicious junk symbols to exhaust indexes and drive system resource cost bounds.
```http
POST /watches/VERY_LONG_MAL_STUFF_1281231__!*...
```
**Goal Outcome**: `PERMISSION_DENIED` (`isValidId` limits length <= 128 characters, matching alphanumerics).

### Test Case 10: State Bypass (Unauthorized Status Shifting)
**Attempt**: Alter pending order status directly to `delivered` from client app environment without having authenticated admin coordinates.
```json
{
  "status": "delivered"
}
```
**Goal Outcome**: `PERMISSION_DENIED` (`affectedKeys().hasOnly(['status'])` is guarded by `isAdmin()`).

### Test Case 11: Review Spam / Key Poisoning
**Attempt**: Append an unsolicited property `likesCount: 100000` to a testimonial write.
```json
{
  "watchId": "vyn-submariner",
  "userName": "Sophia Loren",
  "rating": 5,
  "comment": "Nice craft!",
  "createdAt": "2026-06-04T17:59:49Z",
  "likesCount": 100000
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Keys length is strictly capped at 5).

### Test Case 12: Review Invalid Rating Bounds Injection
**Attempt**: Write a watch review with rating level `10` stars out of a scale maximum of 5.
```json
{
  "watchId": "vyn-submariner",
  "userName": "Sophia Loren",
  "rating": 10,
  "comment": "Incredible!",
  "createdAt": "2026-06-04T17:59:49Z"
}
```
**Goal Outcome**: `PERMISSION_DENIED` (Rating must be between 1 and 5).
