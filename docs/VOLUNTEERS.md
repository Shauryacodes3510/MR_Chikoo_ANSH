# Mr Chikoo Volunteers

The fundraising app at **mrchikoo.com/volunteers** (admin: **/volunteers/admin**). It has its own page, database tables, login storage and service worker. It shares the server, the Supabase project and the Razorpay account with Mr Chikoo.

Shifts, location, nearby volunteers and support contacts: [VOLUNTEERS_SAFETY.md](VOLUNTEERS_SAFETY.md).

## Try it without any setup

In PowerShell:

```powershell
$env:VITE_VOLUNTEER_MODE='demo'; npx vite --port 5180
```

Open http://localhost:5180/volunteers.

The demo runs the real migration and payment code in the browser, against an in-browser Postgres and a stand-in for Razorpay. No money can move. A normal build never contains demo code, and shows an error instead of a QR when payments are not set up.

## Go live

Do these in order.

### 1. Ask Razorpay (do this first, it can take days)

- [ ] The Razorpay account is allowed to **collect donations** for this organisation (business category and KYC). Get this in writing.
- [ ] The **QR Code API** is activated. It is on request only: ask Razorpay support.
- [ ] Ask support which shortest `close_by` they accept. Their docs say 2 minutes in one place and 15 in another. We send 5. If they refuse it, set `VOLUNTEER_QR_EXPIRY_SECONDS`.
- [ ] Check the UPI limits on your account, for one payment and per day.

### 2. Database

1. Run `supabase/migrations/20261227_volunteers.sql` in the Supabase SQL editor. It only adds `volunteer_*` tables and functions. Then run `20261228_volunteer_details.sql`, then `20261230_volunteer_capture.sql`, then `20261231_volunteer_share_qr.sql`, then `20270101_volunteer_safety.sql`, then `20270102_volunteer_sharing.sql`, then `20270103_volunteer_admin_cash.sql`. Running all seven again, in this order, is safe.
2. Authentication → URL Configuration → add `https://mrchikoo.com/volunteers` and `https://mrchikoo.com/volunteers/**` to the redirect URLs. Google sign-in and "Forgot password" need them. Google itself is already set up for Mr Chikoo.

**Volunteers:** anyone who signs in on /volunteers becomes a volunteer, with Google or an existing Mr Chikoo login. They give their name and mobile number first; admins see these under Volunteers, with Call and WhatsApp. **Deactivate** there keeps a person out.

**Admins:** everyone who is an admin in Mr Chikoo (`profiles.is_admin`) is an admin here too, from their first sign-in, and only they see the **Volunteer / Admin panel** switch. To make someone an admin here only:

```sql
SELECT volunteer_srv_make_admin('you@example.com', 'Their Name');
```

### 3. Server settings (Cloud Run service `mrchikoo`)

| Name | Value |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | already used by Mr Chikoo |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | already used by Mr Chikoo. Use test keys on any test site |
| `VOLUNTEER_RAZORPAY_WEBHOOK_SECRET` | a new long random text |
| `VOLUNTEER_PAYMENTS_ENABLED` | `true`, only after step 1 |
| `RAZORPAY_ACCOUNT_ID` | optional, `acc_...` |

Secrets must never have a name starting with `VITE_`: those are put in the browser.

### 4. Webhook

Razorpay Dashboard → Webhooks → Add:

- URL: `https://mrchikoo.com/api/volunteer/webhook`
- Secret: the value of `VOLUNTEER_RAZORPAY_WEBHOOK_SECRET`
- Events: `qr_code.credited`, `qr_code.closed`, `refund.processed`, `payment.authorized`

`payment.authorized` matters: a payment can wait at "authorized" with nobody's screen open, and this event tells the server to collect it.

### 5. Deploy and make one real payment

Merge to `main`. mrchikoo.com passes `/volunteers` on to the app service, so the website needs no change.

- [ ] Sign in as admin and add one volunteer.
- [ ] As the volunteer, make a "Donor chooses amount" QR and pay ₹1 from a phone. The screen must change to **Payment successful, ₹1** by itself.
- [ ] Do the same with "Enter amount".
- [ ] Home → My QR code → Generate. Pay ₹1 to it from **two** phones: both must appear on that screen, and in Admin → Donations as **Permanent QR**.
- [ ] On an Android phone and an iPhone, share it to a WhatsApp status and an Instagram story, then scan it from there.
- [ ] Refund all of them in the Razorpay Dashboard. The totals must go down.
- [ ] Admin → Issues must be empty.
- [ ] Look at the QR on a small phone. Razorpay's picture may be a tall branded card.

## How money is counted

- A UPI donation is counted only after Razorpay confirms it, by signed webhook or by asking Razorpay from the server. The amount shown is the amount Razorpay received. A button in the app can never mark something as paid.
- A payment that Razorpay shows as **authorized** is not collected yet, and Razorpay sends it back to the donor after a few days. The server captures it by itself (from the webhook, the volunteer's screen or the admin sync), but only if it was paid to one of our QRs and, for **Enter amount**, for exactly that amount. Razorpay's capture settings cover only payments made with its Orders API, so do not count on them for QR payments.
- The same payment is counted once, however many times it is reported.
- **Donor chooses amount** uses one reusable QR per volunteer. **Enter amount** uses a new QR that works once and closes after 5 minutes.
- **My QR code** is a separate, permanent QR per volunteer for stories, print or sending to anyone: any amount, any number of people, no end date. Every payment counts for that volunteer, without a donor name. See it in Admin → Volunteers (**From permanent QR**) and Admin → Donations (filter **Permanent QR**, also in the CSV). It keeps receiving money while the campaign is paused or the volunteer is deactivated. To stop one, close it in the Razorpay Dashboard; the volunteer can then make a new one.
- If a payment is late, extra, or cannot be matched to one donor visit, it goes to **Admin → Issues**. It is never dropped.
- Cash a volunteer collects is counted only when an admin verifies the handover. Any admin can do it.
- Cash an admin collects is counted at once, without a check by anyone else. Activity shows every entry.
- Refunds are made in the Razorpay Dashboard. The app follows them.
- Days start at midnight in India.

If a webhook was missed, use **Admin → Issues → Sync with Razorpay**.

## Design of the shared QR picture

The design is `public/volunteer/qr-story.webp`. `src/volunteer/lib/qrCard.ts` puts the volunteer's QR in its white box and makes one 1080×1920 PNG, used for stories, download and sending. The words “100 Girls” are part of the picture, so a new campaign needs a new picture. The QR needs the text inside Razorpay's QR. If Razorpay has switched on **qr_image_content** for the account, they send it; otherwise the app reads it out of their picture. If that fails too, their picture itself is shared instead of the design.

A web page cannot open a WhatsApp status or an Instagram story directly. The buttons open the phone's share list, which offers both. Browsers without a share list download the picture.

## Good to know

- **Volunteer logins** are Google or email and password. Signing in with Google works only for an email an admin has added. Admin → Volunteers → Add creates them, one or many, and shows each new password once. Someone who already has a Mr Chikoo login keeps their password.
- A new volunteer login also gets an ordinary student profile in Mr Chikoo, because the existing sign-up trigger makes one for every new user.
- **Donor details** are optional. Remove old names and numbers (amounts stay) with this, by hand or as a monthly cron job:

```sql
SELECT volunteer_srv_forget_donors(365);
```

- The app does not issue tax certificates (80G).
- The Vercel preview needs the same settings as step 3. Use Razorpay **test** keys there, with their own webhook.

## Payment backend as a Supabase Edge Function (optional)

The Express server already does this job. To use Supabase instead:

```
supabase functions deploy volunteer-api --no-verify-jwt
```

Set the step 3 values with `supabase secrets set`, build the site with `VITE_VOLUNTEER_API_URL=https://<project>.supabase.co/functions/v1/volunteer-api`, and use `<that address>/webhook` in Razorpay.

## Code

| What | Where |
|---|---|
| Screens, admin | `src/volunteer/` |
| Tables, rules, totals, security | `supabase/migrations/20261227_volunteers.sql`, then `20261228_volunteer_details.sql`, `20261230_volunteer_capture.sql`, `20261231_volunteer_share_qr.sql`, `20270101_volunteer_safety.sql`, `20270102_volunteer_sharing.sql`, `20270103_volunteer_admin_cash.sql` |
| QR, webhook, status check | `supabase/functions/_shared/volunteer/core.ts` |
| Express routes | `server_volunteer.ts` |
| Pictures, app icon, manifest | `public/volunteer/` |
| Service worker | `public/volunteer-sw.js` (raise `CACHE` when a picture changes but keeps its name) |

Tests: `npx vitest run src/volunteer`
