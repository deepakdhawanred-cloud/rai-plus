# Rai Plus — Multi-Tenant Payment Configuration & Direct Settlement Guide

**Schema Migration Version:** `20261135`  
**Security Model:** Server-Side AES-256-GCM Credential Vault · HMAC-SHA256 Webhook Verification · Strict Tenant Isolation · COO Verification Gate

---

## 1. Merchant-of-Record Governance

| Payment Product / Flow | Merchant of Record | Settlement Destination | Who Can Configure |
|---|---|---|---|
| Rai Plus School ERP Subscriptions, StudyIQ Pro, Personal Counselling, N3C, Habit Programmes, Student Hub & Brain Games, SSB Academy | **The Counsellor** (`scope: 'platform'`, `schoolId: null`) | **The Counsellor** direct UPI (`deepakdhawanred-1@okaxis`, preserved scannable QR `/assets/payments/the-counsellor-rai-plus-qr.png`, underlying UPI payee: `Deepak Dhawan – DESI COUNSELLOR`) / Bank / PG | **Platform `super_admin` (COO) ONLY** |
| School Tuition, Transport & Academic Fees (`productDomain: 'school_fee'`) | **Respective School** (`scope: 'school'`, `schoolId: <tenant>`) | **Directly into that school’s own bank / UPI / PG account** | Authorised `school_admin`, `principal`, `accountant` of **that school only** (or `super_admin`) |

### Important: Payment Verification Policy (Platform — The Counsellor)
- **Portal access will not be granted until payment is verified.**
- **Login credentials will be issued only after verification.**
- **Payment verification will be conducted by the COO** (`super_admin` in *Payment Setup & UPI → Reconciliation & Refunds*). Paid standalone enrolments are locked (`paymentVerificationStatus: 'pending_coo_verification'`, login returns HTTP `403`) until COO approval unlocks portal access and issues the immutable `TC-RCPT-...` receipt.

---

## 2. Supported Payment Rails (Provider-Agnostic)

1. **Static UPI QR:** School or platform uploads their own static QR image (or uses auto-generated UPI QR). Always pairs with manual UTR fallback verification (`Pending Manual Verification`) until finance reconciles against bank statement.
2. **Dynamic UPI QR:** Generates an exact-amount, order-reference-locked NPCI UPI URI (`upi://pay?pa=...&pn=...&am=...&tr=<orderRef>&cu=INR`) rendered as a crisp local SVG QR matrix (zero third-party QR tracking servers).
3. **UPI Intent:** One-tap mobile UPI deep link (`upi://pay?...`) opening GPay, PhonePe, Paytm, or BHIM directly.
4. **Payment Gateways:** Provider-agnostic adapter supporting **Razorpay**, **Cashfree**, **PhonePe PG**, **PayU**, **Easebuzz**, and **Stripe** with encrypted secrets and HMAC-SHA256 webhooks.

---

## 3. Anti-Spoofing & Verification Guarantees

- **Zero Frontend Secrets:** Gateway `keySecret`, `webhookSecret`, and bank account numbers are encrypted at rest via **AES-256-GCM** (`server/paymentVault.ts`) and **never** returned to clients (masked indicators only).
- **Never Trust Frontend Callbacks, Screenshots, or UTRs:**
  - Frontend callback notifications move an order only to `Awaiting Webhook` — **never `Confirmed`**.
  - Manual UTR / screenshot submissions move an order only to `Pending Manual Verification` — **never `Confirmed`**.
  - An order becomes `Confirmed` and generates an immutable receipt (`RCPT-...`) **ONLY** upon:
    1. A valid constant-time **HMAC-SHA256 verified webhook** (`POST /api/webhooks/payments/:provider/:merchantKey`), OR
    2. Explicit **audited manual finance approval** (`POST /api/payments/orders/:orderId/manual-review`) with bank statement reference logged to `paymentAuditLogs` + `auditLogs`.
- **Duplicate Prevention:**
  - Order creation enforces `idempotencyKey` deduplication.
  - Manual UTR submission blocks reusing a UTR already submitted on another active/confirmed order (`409 Conflict`).
  - Webhook processor records `providerEventId` in `paymentWebhookEvents` to safely ignore replays without double-crediting.

---

## 4. Production Deployment Checklist

1. **Required Environment Variable:**
   - Set `PAYMENT_VAULT_KEY` to a high-entropy 32+ character secret stored in your hosting secrets manager (e.g., Cloud Run / Render / Railway / Hostinger env secrets). The server enforces this in `NODE_ENV=production`.
2. **Database Migration:**
   - Run the additive SQL tables in `supabase/schema.sql` (`merchant_payment_configs`, `payment_orders`, `payment_webhook_events`, `payment_refunds`, `payment_audit_logs`) — all tables have `ENABLE ROW LEVEL SECURITY` enabled by default.
   - Local JSON store auto-migrates via `CURRENT_DB_SCHEMA_VERSION = 20261134`.
3. **Webhook Configuration (Per Merchant):**
   - Configure each gateway dashboard’s webhook URL to:
     - Platform (`The Counsellor`): `https://<your-domain>/api/webhooks/payments/<provider>/platform`
     - Each School: `https://<your-domain>/api/webhooks/payments/<provider>/<schoolId>`
   - Copy the provider’s webhook signing secret into the self-service **Payment Setup & Reconciliation** UI (stored write-only encrypted).
4. **School Self-Service Onboarding:**
   - School Admin / Principal / Accountant opens **Finance 360° & Fees → Payment Setup & Reconciliation** (or **Payment Setup & UPI** in sidebar) → enters school UPI ID, uploads static QR or selects Gateway provider, saves write-only secrets, tests Dynamic UPI QR, and reconciles manual claims & refunds.
