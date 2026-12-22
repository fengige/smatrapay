<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Store vending-software-level API configuration in `vending_software_api_settings`, separate from supplier settings, so each platform has one independently secured configuration.
- Cron and retry-job bearer tokens live in the locked-down `cron_settings` table, never in `app_settings` (app_settings has a public anon SELECT policy, so anything stored there is world-readable).
- Bank payment notifications (NCBA, Sidian) share the `bank_notifications` table, tagged by `bank` with unique (bank, trans_id), and the shared `vendNcbaNotification` vend/retry/SMS flow — so every bank gets idempotency, the retry queue and the admin screen without duplicating logic.
- Admin/vendor Bank Payments use security-invoker `bank_payment_records` (bank ∪ M-Pesa); M-Pesa rows are read-only; RLS/paging stay in the database.
- Per-owner bank credentials live in `payment_account_sidian_settings` / `payment_account_ncba_settings` (one row per payment_method_accounts row, service-role only, secrets never returned; NCBA's is optional); each bank webhook authenticates against the meter owner's active settings, then shortcode matches, then global secrets — so each vendor's credentials stay isolated.
- Admin dashboard totals use authenticated, admin-checked queries with exact counts or complete pagination, and vendor summaries filter by role before limiting recent records, to avoid placeholder or truncated metrics.
- Transaction Records uses security-invoker `transaction_records` (tokens ∪ token-less bank notices), preferring immutable server-prepared commission/owner snapshots; atomic token-linked owner liabilities prevent retry double-charging while preserving RLS.
- Service providers are users with the service_provider role plus a `service_provider_profiles` row (name parts, address, logo, soft-delete `deleted_at`) and one-to-many `service_provider_services`; jobs link via `installation_team_members.user_id` → `service_requests.technician_id` — reuses existing auth and job records without duplicating them.
- Jobs are existing `service_requests`; assigning a provider (`src/lib/jobs.functions.ts`) reuses/creates the provider's `installation_team_members` row in the vendor's "Service Providers" team, so all job views keep one relationship. Predefined services live in `service_catalog`; `service_provider_services.catalog_id` links each offered service to it by name.
- My Jobs customer SMS uses `job-status-sms.server.ts` only after an authorized compare-and-set status change; reuse owner SMS settings and `sms_messages` so credentials remain server-only and failed sends do not undo job progress.
- Customer Jobs reuses the shared jobs view at `/resident/jobs`; server reads require the resident role and the session's `resident_id`, and expose only assignment/status history and provider notes to avoid leaking staff-only events.
- Resident scope uses active unit_assignments → units → meters; resident_token_purchases vend only after confirmed M-Pesa callbacks, keyed resident:<purchase id>, preventing foreign reads and duplicate vending.
- Resident maintenance photos reuse `service_request_events.storage_path` in the private `meter-evidence` bucket under the resident's isolated folder; request/event/photo creation is atomic and photo reads require server-checked job ownership before short-lived URLs are signed.
- Resident Feedback & Enquiries uses existing feedback/enquiry records with admin-checked functions and RLS; staff replies reuse `staff_response`, so no duplicate messaging or role model is introduced.
- Resident password login/recovery privately resolves existing `users.username` or `users.email`, verifies email aliases match the linked Auth email, authenticates with an isolated nonpersistent provider client and checks active resident access; never expose an anonymous lookup endpoint or rewrite existing usernames to enable email sign-in.
- Resident usernames share the existing nullable username column with a case-insensitive trimmed unique index; account creation/updates normalize resident names and staff manage them through existing scoped workflows, so existing identities are not duplicated.
- Resident login/recovery abuse counters persist as hashed account/IP keys in service-only `resident_auth_limits`; password setup/recovery use the managed auth sender and verified recovery flow, never stored or emailed permanent passwords.
- Password recovery UI requires the SDK recovery event bound to the session user; password writes additionally verify signed OTP/recovery authentication claims server-side, so a forged URL on a normal password/OAuth session cannot authorize a reset.
- Resident Account tabs allow only admins/current scoped vendors to update resident-only Auth passwords, with password-free audits and security notifications, preventing account takeover.
- Resident photos reuse users.profile_image/private avatars and shared fallback avatars with ten-minute signed reads; portal menus share the resident-profile query for refresh, never render raw storage paths. Preserve raw paths for edits and delete superseded own photos.
- Resident-only identities require provider-verified TOTP assurance across RPCs and sign-in methods; bearer-bound enrollment/verification never changes staff authentication.
- Resident mobile chrome and feature hubs reuse protected resident routes and existing server services; responsive styling is scoped to the resident shell so staff portals retain their layout.
- PWA registration has one guarded browser module; generateSW stores only public offline fallback/icons and hashed static assets, never personal HTML or API responses, so offline access cannot disclose account data.
- Resident notification destinations are allowlisted resident routes; purchase identifiers remain in validated route search state so refresh checks the existing payment instead of initiating another one.
- Pay-as-you-go products live in `payg_products` (vendor-owned via RLS, images in private `payg-products` bucket under the vendor folder); residents read active products only from vendors owning meters in their assigned units, via server functions — keeps catalogues vendor-isolated.
- Pay-as-you-go summaries use one `payg_service_summaries` row per vendor with session-derived writes and RLS-bound reads; residents resolve summaries through the catalogue's meter-vendor relationship, showing individually attributed summaries when multiple vendors are relevant.
- Pay-as-you-go applications snapshot terms in `payg_applications`; admin approval atomically creates `payg_plans`, and service-only payment attempts require an approved application and live vendor-owned M-Pesa configuration without platform fallback. Capability-bound callbacks plus Daraja STK Query verify payments; uncertain attempts block duplicate charges.
- Pay-as-you-go products require admin approval for resident discovery; vendor edits reset review, and admin deletion is soft to retain applications and payment history.
- Resident dashboard/catalogue and support chat reuse the resident-bound `readResidentPaygPlans` helper; AI receives only allowlisted plan/progress fields so payment truth and isolation stay consistent without exposing payment credentials or raw errors.
- Zone SELECT policies check direct vendor ownership alongside relationship helpers so newly inserted rows are readable during INSERT RETURNING without weakening vendor isolation.
- Vendor-created landlord visibility uses a caller-bound private RLS helper joining protected roles and users.created_by; keep ordinary reads RLS-bound so unassigned landlords appear without cross-vendor access.
- Property create/update/import flows share property-errors.ts to translate uniqueness conflicts without disclosing database constraint names or other owners' records; preserve existing uniqueness rules.
- Property SELECT checks direct vendor creation or explicit vendor ownership independently of unit/meter helpers, allowing new empty properties to read back while retaining existing relationship scope.
- Vendors/admins review PAYG via audited review_payg_application. Resident details prove own application access before safe history reads; both portals reuse PAYG progress/schedules from approval date and link by application ID.

- Token history: bounded ranges/counts, timestamp/id order, session-owned vendor joins prevent foreign reads.

- Instant Chat reuses existing identities and role records; checked database RPCs own conversation/message mutations, participant-bound RLS owns reads, and private per-user doorbells invalidate shared chat queries without exposing message payloads.
- Chat attachments use a private conversation/user storage namespace and short-lived signed downloads; audit records retain moderation history while removed members lose live access.
- Chat history uses timestamp/ID cursors and caller-private clear-history state; staff roles retain staff mobile chrome even when also residents, preventing skipped messages and covered composers.
- Private resident chats remain serving-vendor-only and close when that relationship ends. Residents and staff can create groups; resident-created groups are resident-only and use same-serving-vendor directory/membership checks without exposing resident emails. Staff relationship rules and admin-only member management remain.
- Property notice groups use `create_property_group_chat`: staff who manage a property (`private.chat_staff_manages_property`) snapshot its current active residents into a normal group, so tenant notices reuse chat delivery, unread counts and RLS. New resident unit assignments auto-join existing groups for that property via a unit_assignments trigger (chat_conversations.property_id), so groups stay current without manual edits.
- The resident phone app (`expo/`) uses only zod-declared operations in `src/routes/api/public/resident/`, each wrapped in `asResident` (portal security parity); change their schemas additively for installed builds.
- Phone chat runs through `src/lib/resident-chat.server.ts` as the caller (chat RPCs and RLS decide access); personal blocks (own-rows-only `chat_blocks`) apply when mapping output; the phone listens only on the `chat:user:<id>` doorbell and refetches; no message content leaves the checked operations.
