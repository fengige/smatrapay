# Roadmap

- [x] NCBA statement check before an administrator retry (vendors retry freely): administrator records statement reference/amount/date (and supplier confirmation after an unanswered attempt); only a match allows one retry within 24 hours; history kept per payment. 18 focused tests passed.
- [ ] Signed-in statement check → retry acceptance (blocked: no NCBA payment currently needs attention and the sandbox account has no administrator role).

- [x] Bank Payments (admin + vendor): M-Pesa payment requests and Pay Bill confirmations listed with NCBA and Sidian through the `bank_payment_records` view; M-Pesa rows are read-only (no retry). Rejected payments now show under Needs attention with a Rejected label. NCBA completed and failed payments were already recorded and listed.
- [ ] Bank Payments signed-in admin/vendor acceptance of the M-Pesa rows (blocked: requester's sandbox account has no admin or vendor role and the request named no account to sign in as).

- [x] Public Token Checker: exact-meter public RPC returns three safe credit transactions without login; private table access unchanged, hashed atomic visitor/meter/global limits added. Nine tests pass, signed-out desktop/mobile readback verified with three real transactions, no errors or page overflow.

- [x] Vendor applications: public four-step wizard, private rate-limited intake, administrator tab/details/confirmation, reserved-ID provisioning and atomic vendor profile/role completion, independent email/SMS claims and outcome audits. 56 focused tests passed; real public submission/admin readback, search/filter, rejection confirmation and mobile verified. Temporary application removed without notifications.
- [x] Vendor application final browser matrix: all four steps, all service options, Back persistence, consent validation, administrator tabs and existing vendor list tested at 390/1280px under both color-scheme preferences; fixed mobile header overflow and centered application empty state. Current theme colors remain the existing shared palette; 24 workflow tests passed again.
- [ ] Vendor application real email delivery (blocked: existing notify.smatrapay.com verification timed out).
- [ ] Vendor application live account acceptance/setup and SMS receipt (blocked: no real applicant/recipient supplied; do not send test messages to an unrelated phone. Installed completion and provisioning/notification retries verified with isolated fixtures; no live vendor account created).

- [x] Token Checker: homepage CTA preserves vendor destination; public exact meter confirmation, authenticated resident-scoped latest-five tokens, configured support contacts only, 18 tests and desktop/mobile valid/invalid/anonymous-denial acceptance passed.
- [x] Token Checker public history acceptance supersedes the former resident-login requirement; signed-out real three-transaction readback verified without changing accounts or payments.
- [x] Token Checker history: latest three credit tokens shown as a table with Date/Time (EAT), Property, Unit Name, Meter, Token, Units, Amount, Reference; unit/property names resolved server-side from the verified meter's unit, lookup failures never block history. 10 tests passed; build OK.
- [x] Token Checker "Meter verified" icon now uses a new semantic green `success` theme token (light and dark).

- [x] Resident login SMS explicitly targets the existing active TIARACONNECT credentials and REZICOM sender, independently of other SMS defaults/senders. Existing configuration confirmed; provider/sender request and redacted-history regression test added. Real SMS delivery remains pending resident acceptance below.

- [x] Resident registered-phone SMS OTP: existing identities/default SMS settings, private unique active resident-only matching, server verification, five-minute single-use challenge-bound hashes, 60-second cooldown, five guesses, account/IP limits and redacted SMS history; 63 focused resident tests pass, installed database verification tested, desktop/mobile unknown-number/incorrect-code denial and protected-route rejection verified without browser errors. Password, Google and staff flows retained.
- [ ] Real registered-resident SMS receipt → successful portal login acceptance (blocked: requires the resident to receive and enter their own SMS code; no resident OTPs or live account sessions fabricated). Provider failure tested with a simulated failure, not a real SMS outage; publishing remains a separate action.

- [x] Secure resident Google sign-in: provider enabled, unique active same-account verified email check, no automatic Google resident creation, restrictive database/API authorization, safe denial/sign-out, unchanged password/phone methods; 52 tests pass and desktop/mobile cancellation/protected-route checks pass.
- [ ] Actual resident Google consent → dashboard acceptance (blocked: requires the resident to complete their own Google sign-in; managed test sessions do not reproduce Google OAuth). Foreign Auth IDs are denied for management assistance rather than silently merging accounts; no resident or role records created.

- [x] Landlord dashboard: confirmed-only Daily/Weekly/Monthly/Annually property collections, Nairobi calendar boundaries (Monday–Sunday week), meter-type breakdown, deduplication, cross-vendor authorized scope, and automatic/manual refresh.
- [x] Landlord dashboard: latest five successful tokens across all dates, responsive table/mobile list, existing /landlord/recent-tokens action, empty/loading/error states, and display-only fields without supplier configuration.
- [x] Collection totals, status exclusions, 1403-meter/1206-payment completeness, lowercase meter types, ordering and five-row limit verified with focused tests; persisted sample reconciles KES 0 daily, KES 2330 weekly and KES 8781 monthly/annually, with five newest token IDs matching.
- [ ] Landlord dashboard signed-in desktop/mobile acceptance (blocked: requester has no matching Auth account; explicit kimanid49@gmail.com session mint requires approval unavailable in this context). Signed-out desktop/mobile routes correctly return to sign-in without page errors; no live payment or assignment records changed.

- [x] Verified kimanid49@gmail.com My Properties (7 properties), pricing (1403 meters) and all three generated reports; fixed oversized scoped reads and capped meter lookup, 27 tests pass/build OK. Submitted meter 0293500112512 KES 250 → 200 and approved through the administrator account linked to fengige@gmail.com; landlord UI and persisted request/price confirm approval. Reports have no matching payment records for the checked period.

- [x] Replace vendor landlord Assigned Units tab with My Account; scoped provider password updates, password-free audits/notifications, 49 tests pass; signed-in Jubilee → Samburu account form, confirmation rejection, cancel and desktop/mobile verified; build OK.
- [ ] Real landlord password save/sign-in acceptance (blocked: no new password supplied or permission to replace an existing landlord password for testing; no live passwords changed).

- [x] Fix Jubilee Utilities → Samburu Heights eligibility; signed-in seven-property save and readback verified, repeated assignment retains exactly seven rows, 12 regression tests pass with vendor scope and anonymous denial unchanged.

- [x] Fix missing THE 46 RESIDENCY ANNEX in both vendor landlord assignment dialogs by reading complete authorized properties independently of capped unit lists.
- [x] Signed-in Annex assignment-list verification completed as the user-named Jubilee Utilities vendor; Annex saved and visible in Samburu Heights property details.

- [x] Hide Meter Suppliers menu and pages in vendor/landlord portals; direct supplier URLs redirect to the appropriate dashboard, administrator supplier management and meter supplier selections retained. 10 tests passed; preview build OK.
- [ ] Signed-in vendor/landlord supplier redirect verification (blocked: no requester-linked session; portal sign-in required).

- [x] Vendor pricing: actual unit names and effective owner/property commission columns, caller-bound persisted reads, property precedence, save/refetch synchronization, and tested isolation; calculations and price actions unchanged.
- [ ] Vendor pricing signed-in desktop/mobile table and administrator save → vendor readback acceptance (blocked: no requester-linked vendor session; preview sign-in required). No live configuration values changed.

- [x] Administrator commission targeting: required searchable role-matched owner/account and property scope, persisted targets validated by server and database guard, retained per-property precedence/audits and immediate refresh; 55 tests passed, preview build OK, anonymous target reads denied. Calculations unchanged.
- [ ] Administrator targeting signed-in save/readback and desktop/mobile controls (blocked: no requester-linked administrator session; signed-out desktop/mobile redirect to auth without errors). No real configurations changed during verification.

- [x] Administrator owner commission save/readback: owner-scoped persisted configuration, actual-owner table mapping, successful-save query refresh, periodic/focus/realtime synchronization, and atomic history; 47 regression tests passed, preview build OK, vending calculations unchanged.
- [ ] Signed-in owner commission save/table readback and mobile acceptance (blocked: requester has no mintable administrator account; administrator preview sign-in required). No real owner configurations were fabricated or changed during checks.

- [x] Administrator property Units tab: show currently assigned electricity/water/gas meter numbers from the meter relationship; preserve search, sorting, exports and other portals.
- [ ] Signed-in Units tab assignment readback (blocked: no requester-linked administrator account/session; preview sign-in required).

- [x] Fix administrator pricing refresh test build errors: preserve defined meter rows during updates; both affected tests passed and preview build OK.

- [x] Administrator pricing table: WHO PAYS COMMISSION beside commission/VAT reads saved owner-account-specific settings; absent configuration explicitly shows Not configured without substituting global defaults or per-meter overrides.
- [x] Populate owner-specific commission/VAT/payer and verify distinct owners in focused query/mapping tests; separate owner configuration form preserves system-wide settings and current vending calculations.
- [x] Administrator commission save synchronization: refetch persisted settings and meter data after successful saves and during page refresh; preserve drafts, validation, errors and audits, with periodic/focus refresh.

- [x] Rechecked commission payer safeguards: changed retry amounts/units rejected, confirmed provider tokens recover without another vend, immutable snapshots enforced; 88 regression tests passed. Signed-in/live payment acceptance remains blocked by unavailable requester account and payment authorization.

- [x] Commission payer: administrator configuration, authoritative resident/owner vending calculations, immutable transaction terms, atomic owner liabilities/balances, transaction/bank exports and receipt reconciliation; provider claims prevent concurrent duplicate vending. No refund flow exists; token revocation does not erase liability.
- [x] Commission payer regression tests: Owner full-payment and Resident deductions, CALIN/Icon payloads, stored terms, retry preservation and reporting totals; no real charges made.
- [ ] Commission payer authenticated live acceptance (blocked: no requester-linked administrator account/session; provider-confirmed live purchases need explicit payment authorization). Signed-out pricing redirects to auth without browser errors; production publication not performed.

- [x] Administrator pricing total now uses the complete system registry independently of every filter; list matches remain separate, assignment changes trigger refresh and failures do not display zero totals. 15 tests passed; build OK. Pricing rules and Vendor/Landlord portals unchanged.
- [ ] Signed-in system-wide total and live creation/import/assignment refresh acceptance (blocked: no requester-matching auth account/session available). No live meters, assignments or prices changed.

- [x] Add All properties/specific-property filters to administrator, vendor and landlord pricing using property IDs; combine with search/type filters, preserve full account totals and isolation. 15 focused tests passed; build OK.
- [ ] Signed-in property-filter acceptance across all three pricing portals (blocked: no requester-matching account/session available). No prices or approvals changed during verification.

- [x] Correct administrator pricing meter/owner totals and complete approval lists/actions using stable complete reads, property-linked landlord ownership, bounded large actions and refresh; 18 regression tests passed and build OK. Existing pricing permissions preserved; no live prices changed.
- [ ] Signed-in administrator pricing count/filter and approval acceptance (blocked: no auth account matches the requester; preview sign-in required). Signed-out access redirects to auth with no page errors; no live approval performed.

- [x] Handle vendor price selections over 1,000 meters with bounded requests, progress and remaining-selection retries; preserve ownership checks and admin approval.

- [x] Correct vendor pricing meter totals using complete authorized records; add the missing read-only landlord pricing page with cross-vendor landlord scope, automatic/manual refresh and count regression tests. 16 tests passed; build OK; pricing mutations and admin behavior unchanged.
- [ ] Signed-in vendor/landlord pricing counts and creation/import/assignment refresh acceptance (blocked: no requester-matching account/session can be minted). Both signed-out pages redirect to auth without browser errors; no live meter records changed.

- [x] Align administrator/vendor property-list Units totals with complete property-detail unit reads; 16 focused tests passed including 5,000-unit counts and failed-page handling. Admin detail Units now shows actual records, not planned count; build OK.
- [ ] Signed-in administrator/vendor property list-to-detail count verification (blocked: no requester-matching account/session could be minted). No property or unit data changed.

- [x] Vendor Bulk Resident Import: CSV name/email/unit/property, scoped preview and confirmation, duplicate protection, locked audited creation/assignment, row results and error download. 13 tests passed; installed service-only completion guards verified; build OK.
- [ ] Vendor resident import signed-in preview/save/readback acceptance (blocked: injected account has no vendor access and requester has no mintable account). No live residents created or emails sent during checks.

- [x] Bulk meter assignment in admin/vendor portals: exact five-column scoped template, existing-reference validation, preview/confirmation, locked audited assignments, duplicate/retry skips, totals and error CSV. 36 focused tests passed including installed scope/grants; signed-in admin template/invalid preview/error download and mobile verified, no page errors, build OK.
- [ ] Bulk assignment successful save/readback and vendor signed-in acceptance (blocked: available session is admin-only and no eligible real example was returned; no live records fabricated or assignments changed during verification).

- [x] Automatic refresh added to landlord My Properties/details and Bank Payments for units/meters/property/assignment/payment changes; source tables published with existing RLS unchanged. 27 refresh/scope tests passed, publication verified, build OK; available admin session correctly denied landlord pages with no page errors.
- [ ] Verify vendor creation → open landlord page updates end-to-end (blocked: available session has no landlord role; authorized landlord session required). No units, meters or payments fabricated for testing.

- [x] Administrator property Units CSV import now uses unit/meter fields, mandatory UnitName and active Status default. 22 tests passed; signed-in admin dialog and server validation verified (valid name defaults active; missing name rejected), no page errors, build OK. No live units imported during checks.

- [x] Landlord portal: expandable Payments, Properties, Reports & Analysis; scoped recent tokens/vending/bank filters; cross-vendor linked properties/units/meters; reconciled daily/monthly reports with PDF/Excel exports. 37 focused tests passed, including installed ownership/grants and actual file generation; build OK. Available vendor session was denied landlord access without page errors. No live payment/retry or publishing performed.
- [ ] Landlord signed-in property/filter/pagination/report/download and mobile acceptance (blocked: available session is vendor-only, requester has no matching auth account, landlord test-account question skipped). No landlord identity was selected or access altered for testing.

- [x] Add Edit meter / Save meter & retry to admin/vendor bank payments with source/target ownership checks, safe-state and confirmed-payment gates, row-locked audited correction, compare-and-set vending claims and duplicate-callback preservation. Migration 0031 adds correction history/RPC; 45 focused tests passed, installed anonymous RPC denial verified, build OK.
- [ ] Signed-in meter correction/save/retry/readback acceptance (blocked: no requester-matching auth account/session; authorized admin/vendor preview sign-in required). No real payment was redirected or token generated during testing.

- [x] Add vendor Property Details → Units → Add Unit with shared Unit Management validation, fixed property, authenticated atomic creation/count/audit RPC, own-property unit read policy, listing refresh and success/error feedback. 18 validation/installed ownership/grant/property regression tests passed; build OK; signed-out property route redirects to /auth without page errors. No tables/columns added.
- [ ] Verify signed-in unit creation and readback under the selected property (blocked: no requesting-user auth account; authorized vendor preview sign-in required). Installed ownership/grant tests passed; no live unit was created.

- [x] Add server-paged POS sales and token history in admin/vendor portals, shared controls, filter resets and isolation tests; 22 regression tests passed and build OK. All four signed-out routes redirect to /auth without page errors; existing meter relationship verified. No database changes.
- [ ] Signed-in POS/token-history page navigation and vendor A/B browser acceptance (blocked: no auth account matches requester; an authorized admin/vendor preview session is required). Isolation, filtered counts and page navigation verified in focused database-query tests, not live signed-in screens.

- [x] Add /resident/payg-applications linked from resident catalogue/application summaries; own application details, safe review history, shared approval-date schedules and confirmed-only progress. 47 tests passed; preview build OK; signed-out page redirects to /auth with no page errors. No schema or payment changes.
- [ ] Signed-in resident applications list/details/schedule acceptance (blocked: no requester-linked auth account/session; resident sign-in required). No application or payment records fabricated.

- [x] Admin /pay-as-you-go vendor product review, editing, audited soft deletion and resident application approvals; existing products default to pending and vendor edits require reapproval.
- [x] Resident application form and approval tracking; approval atomically creates snapshotted payment plans. Server/database payment gates require approved products and applications.
- [x] Pay-as-you-go requires live vendor-owned M-Pesa receiving configuration without platform fallback; preserved provider confirmation, idempotency and dashboard progress. 46 tests passed, including evaluated installed charge predicates; build OK and all three signed-out routes redirect to /auth without page errors.
- [ ] Signed-in admin review/resident application/payment acceptance (blocked: no requester-linked account; preview sign-in required). Live charges additionally require vendor M-Pesa setup, corrected product totals, published callback changes and explicit payment authorization. Both current vendors' products have no configured live receiving account; HomePlus Max KES 21,750 conflicts with KES 34,000 plan total; TV bundle KES 62,000 conflicts with KES 108,280 plan total. No payment made or product approved automatically.

- [x] Add vendor-owned editable Pay-as-you-go summaries with session-derived writes, database isolation and resident meter-vendor-scoped reads; product behavior preserved.
- [ ] Signed-in summary save/refresh and vendor A/B/resident page acceptance (blocked: no requester-linked session; authorized preview sign-in required). Installed policy expressions and summary-matching tests verified separately.

- [x] Add resident-scoped Pay-as-you-go plans and confirmed payment progress to support chat, with instalment starters; 33 tests passed, build OK and signed-out access denied.
- [ ] Signed-in instalment chat answer acceptance (blocked: no requester-linked account/session; resident sign-in required). No payments or plan records changed.

- [x] Added resident Pay-as-you-go Buy/review controls and dashboard/catalogue confirmed-progress views; snapshotted plans, serialized payment attempts, provider STK Query verification, scoped reads and dedicated capability-bound callback without token vending. 33 tests passed; preview build OK; authorized Kalyango phone/desktop catalogue and dashboard checks passed; forged callback rejected with 401.
- [ ] Live Pay-as-you-go charge/confirmation/progress and concurrent database-flow acceptance (blocked: no Kambasco/platform M-Pesa configuration or payment authorization; callback deployment not requested). Current HomePlus Max catalogue price shown as KES 21,750 conflicts with KES 2,800 + 480 × KES 65 = KES 34,000; payment validation rejects inconsistent terms until vendor resolves them.

- [x] Created the supplied HomePlus Max offering through Kambasco Technologies Ltd's vendor form; refresh and database read confirmed KES 2,800 down payment plus KES 65/day for 480 payments. Authorized Kalyango Mohammad session displayed the product, vendor attribution and plan in the resident catalogue; screenshots verified. Only one real product was supplied; no photo supplied.

- [x] Resident mobile follow-up: installation control in More, allowlisted notification links, offline request/receipt/profile/security controls and refresh-safe existing payment links; current services reused.
- [x] Follow-up regression: 68 tests passed; 360/768/1280px public sign-in/offline screenshots without overflow or page errors; resident/admin/vendor URLs deny signed-out access, manifest/icons load and preview registers no workers; build OK.

- [x] Resident mobile app: resident-only header, Home/Payments/Utilities/Requests/Account tabs, More, safe-area/touch layouts, stacked meter/payment/request lists and existing feature hubs; staff layouts retained.
- [x] Resident PWA: logo-based icons/manifest, guarded generated worker, non-sensitive offline fallback, connection-required purchase review and reconnection refresh; no personal HTML/API caching.
- [x] Resident regression checks: 84 tests passed; public sign-in tested at 360/768/1280px without overflow or page errors, protected mobile links redirect to sign-in, preview registers no workers; build OK.
- [ ] Resident authenticated mobile acceptance: home/tabs, purchase confirmation, request/photo creation, profile/password/2FA and sign-out (blocked: no account matches requester; authorized resident preview sign-in required). Rent/invoices/documents remain unavailable in existing workflows.
- [ ] Installed-app/offline acceptance on Android/iPhone (blocked: publication authorization and supported device/browser; no deployment performed).

- [x] Shared resident avatars: Profile Photo columns, authorized batched ten-minute photo reads, consistent detail/profile fallbacks and refresh; upload rules unchanged; 45 tests and preview avatar states passed, build OK.
- [ ] Shared avatar signed-in acceptance across admin/vendor/resident pages and upload/removal persistence (blocked: no account matches the requesting user for preview sign-in).

- [x] Resident profile implementation: Personal Info, Account, Audit Logs; private own-photo preview/upload/removal, permitted existing resident fields, provider password verification, TOTP enrollment/verified disabling and own paginated audits; 48 tests passed and build OK.
- [ ] Resident profile live acceptance: photo upload/edit/removal, personal save, real password change, TOTP enrollment/verification/disable and persistence/isolation checks (blocked: resident session access was declined; resident sign-in in preview is required). Provider TOTP availability remains unverified; no recovery codes or SMS second factors are offered.

- [x] Resident email-style sign-in: registered email or existing username with private matching; 44 tests passed; real email/password login, My Jobs (empty) and My Properties (assigned home/meter) verified.

- [x] Resident Account tabs at /residents/$id and /vendor/residents/$residentId: admin-only and current vendor-assignment-scoped Auth password updates, policy validation, audit and resident notification; 42 tests passed and build OK.
- [ ] Real Account password update and resident sign-in verification (blocked: no account matches the requesting user; sign in in the preview). Signed-out access denial and mocked server scope/provider outcomes verified.

- [x] Resident username/password sign-in: private account lookup, case-insensitive usernames, active resident checks, persistent abuse limits.
- [x] Resident username password recovery: generic responses, trusted redirects, SDK recovery event and server-verified recovery authentication before password change.
- [x] Resident authentication rules (25 tests), signed-out login/recovery and forged recovery URL rejection verified; latest build passed.
- [x] Successful resident password sign-in verified with the supplied resident account.
- [ ] Emailed recovery completion (requires access to the resident's recovery email).

- [x] My Jobs: customer SMS sending using existing owner SMS settings, failure history and safe status persistence; notification tests passed.
- [x] Customer Jobs: resident-only service requests, statuses and provider updates at /resident/jobs; isolation tests passed.
- [ ] Signed-in customer SMS and Customer Jobs verification (blocked: no session can be minted for the requesting user's account; sign-in required).

- [x] Rebuild Service Providers to match the Users page layout, filters, export controls and table.

- [x] Mail tab: send-test email button (managed mail pipeline)
- [x] Google Map tab: live map preview with configured key
- [x] Admin dashboard: currency conversion helper card

- [x] Transactional locking for meter assignment mutations
- [x] Pagination + sorting on agent/vendor/landlord assignment history
- [x] Edit profile image on agent, vendor and landlord detail pages
- [x] Server-side pagination on agent/vendor/landlord lists
- [x] Meter dashboard: assigned meters, status and usage trends per agent/vendor/landlord
- [x] Meter management create/edit/delete + live meter readings panel per holder
- [x] Token ledger page with per-holder transactions, units and readings
- [x] Meter unit type + price per unit surfaced; revenue per meter type on dashboard and ledger
- [ ] Payment methods: redesign to Digital/Offline tabs with logo upload shown beside each method
- [x] Payment History page grouped by landlord/agent/vendor with method and account
- [x] Vendor Portal (dashboard, zones, meters, residents, assignments, reports, notifications, profile) with server-side vendor scoping
- [x] Vendor Prepaid Meter Operations (activation, tokens & payments, readings, service requests, installation teams, prepaid dashboard cards, meter activation/reading tabs, resident prepaid account, extended reports)
- [x] Installation status shared across admin + vendor meter pages
- [x] Property details: owner-specific profile card and Landlord/Agent/Vendor links
- [x] Vendor POS + POS Shift Report (vendor-scoped counter sales, receipts, SMS re-send)

- [x] Vendor portal: mirror admin Property Management layout
- [x] Admin Token Management + Token Ledger: show vendor-issued tokens and overdraft limits
- [x] Vendor portal: mirror admin Meter Management page
- [ ] Vendor portal: Resident Management (add/edit/assign unit/activate/deactivate/archive, resident details with 5 tabs)
- [ ] Vendor portal: Landlord Management (add/edit/assign unit/activate/deactivate/archive, landlord details with 7 tabs)
- [ ] Vendor portal: Property Management (add/edit/activate/deactivate/archive, property details with Units, Address, Unit Timeline, Residents, Owner Details, My Photos tabs)

- [x] Vendor portal: standalone Add Landlord / Add Property / Add Resident wizard pages (/vendor/landlords/new, /vendor/properties/new, /vendor/residents/new), linked from the listing pages
- [ ] Vendor portal: AI tenant application chat (/vendor/residents/apply) that prefills the Add Resident wizard
- [x] Vendor portal: mirror admin meters/bulk-add on /vendor/meters/bulk-add
- [x] Vendor portal: /vendor/properties/new mirrors admin /properties/new wizard
- [x] Vendor portal: /vendor/residents/new mirrors admin /residents/new
- [x] Meters: Vending Software select in Add Meter modal, /meters/bulk-add, bulk-add dialog
- [x] /meters page: Vending Software column
- [x] Supplier API settings per vending software (CALIN/REZICOM/SUNKING) with default fallback
- [x] Meter details pages (admin + vendor) show Vending software

- [x] Vending Software admin module (list, details with Info/Meters/Usage/Activity tabs, CRUD, audit logging, sidebar entry)
- [x] Vending-software-driven token generation: meter → assigned vending software → supplier API settings → CALIN POS_Purchase / maintenance calls, idempotency keys, masked integration logs
- [x] Vending Software details: independent admin-only API Settings tab with secure per-software credentials and connection testing
- [x] Show Commission and VAT under Rate in meter search results on /pos and /token-management
- [x] Hide Commission & VAT on Commission section on Price Management
- [ ] Show Commission and VAT under Rate in meter search results on /vendor/pos and /vendor/token-management
- [ ] Dashboard: tokens generated per vending software and per meter, with breakdown of failed attempts
- [x] Retry queue: automatic scheduled retries every few minutes (done — pg_cron drain job every 5 min, verified 200)
- [x] /ncba-payments: display the NCBA Endpoint URL (done — verified with copy button)
- [ ] Live Sidian C2B test through token and SMS (blocked: Sidian username/password not saved)

- [x] Admin dashboard: replace placeholder metrics with current records and correct module links
- [x] Staff login: hide the Agent portal from the "Select Portal" list
- [x] Admin sidebar: hide the Agent Management menu entry
- [x] Service Providers module: list actions, Add page with services, details tabs, logo/photo, suspend/soft delete
- [x] Vendor Jobs page (/vendor/jobs): assign service requests to service providers
- [x] Admin Jobs page (/jobs): search, filter, assign; provider names link to Service Provider details
- [x] Service provider "My Jobs" page (/service-provider/jobs)
- [x] Shared service catalog; providers pick services from it
- [ ] Signed-in check as a service provider (blocked: no service provider account exists in the database yet)
- [x] My Jobs status updates (In Progress / Completed / Cancelled) with vendor + customer notifications
- [x] Jobs tab on resident details (/residents/$id and /vendor/residents/$residentId): resident-filtered job list, staff job timeline, vendor scope enforced server-side

- [x] Resident Portal: dashboard, properties & meters, M-Pesa token purchase (owner config → platform), transactions with safe retry, token statement, maintenance requests, notifications, profile, AI support + escalation, feedback, insurance/loan enquiries.
- [ ] Rent/service-charge invoices, rent statements, documents (deferred by user: "coming soon").
- [x] Private photo uploads on resident maintenance requests; authorized resident/admin/vendor job details show photos.
- [x] Admin Resident Feedback & Enquiries screen at /resident-inbox: search, type filter, pagination, message details and replies.
- [ ] Signed-in photo submission and staff reply verification (blocked: requesting user's account has no mintable session; sign-in required).
- [x] Signed-in resident verification: email/password login redirects to /resident/dashboard; /resident/jobs and /resident/meters load successfully.

- [x] Publish resident PWA for phone install testing
- [x] Landlord portal: price change requests section (like vendor My price change requests)
- [x] Vendor price management: show assigned landlord per meter row

## Homepage brand + vendor CTA (Nov 19)
- [x] Install new logo in site header, sign-in panel, tab icon and app icons
- [x] Add "Become a Vendor" button next to Log in
- [x] Point "Become a Vendor" at /vendor-register as requested; Token Checker and login retained.
- [x] Use the supplied SmatraPay logo artwork; registration branding matches SmatraPay.

## Instant Chat
- [x] Resident-created staff-only groups with administrator/vendor/landlord search, validated membership and group notification readback.
- [x] Resident group creation and staff-directory desktop/mobile acceptance with isolated test accounts: 23 tests passed; live group creation, administrator unread notification, bidirectional messages and mobile directory verified; temporary group/notifications removed.
- [x] Resident-only groups: searchable same-serving-vendor resident directory, no resident email exposure, enforced membership and administrator add-participant safeguards; 24 focused tests pass and preview builds cleanly.
- [x] Resident-only group desktop/mobile acceptance: eligible resident discovery/creation/chat, unrelated-resident and staff-invitation denial, administrator staff-add denial, live replies, unread group notifications and mobile layout verified; temporary groups/notifications/profiles removed.
- [x] Private/group chats, persisted messages, receipts, secure attachments, search, in-app/browser-tab alerts and mobile interface.
- [x] Expandable Communications sidebar, top-bar unread/recent-chat dropdown, vendor/landlord profile entry points and administrator reporting/moderation.
- [x] Installed permission/integrity regression tests and real administrator/vendor/landlord session acceptance: private bidirectional messaging, groups, typing, recipient receipts, file upload/readback, foreign edit/send/history denials, moderation, suspension/restore, removed-member download denial and mobile controls; 34 tests pass and preview builds cleanly.
- [ ] Email reminders (blocked: notify.smatrapay.com sender verification expired; delivery integration is not connected, and the email switch stays disabled).
- [ ] Notifications after all browser tabs close (blocked: background push delivery is not implemented; current pop-ups work only while a portal tab is running).

## Resident Android app (Dec 19)
- [x] Native resident app (expo/) sharing existing accounts and data: password sign-in with authenticator code, meters, M-Pesa token purchase and token slip, payments, requests, notifications, profile. Signed-in operations verified with a test resident; screens checked in Quick view.
- [x] Stay signed in between app launches: the session from resident sign-in is kept encrypted by the phone auth client and renewed; sign-in, reopen and sign-out verified in Quick view (not yet on an Android phone).
- [ ] Real resident sign-in, live M-Pesa purchase and Android phone install acceptance (blocked: needs a resident's own credentials/payment and a test build started after this change is saved).
- [x] App chat: Chat tab with unread badge, conversations, sending, earlier messages, mute, report and block; live refresh through the existing private chat doorbell; in-app alerts and background notifications. 4 rule tests pass; list, conversation, send, report, block/unblock and in-app alert checked in Quick view with sample chats; the real operations answered for a signed-in account with no chats and refused a signed-out caller.
- [ ] App chat with a real resident in a real group, and on an Android phone (blocked: needs a resident's own sign-in and a test build).
- [ ] Starting new chats/groups and opening attachments in the app; request photos, Google/SMS sign-in, password reset and in-app privacy page (not built yet in the app; available on the web portal).
