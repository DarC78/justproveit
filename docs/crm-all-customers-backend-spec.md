# AllCustomersView: required backend contract

## Record comments

Every row exposes Add comment with optional Next Action Date. This is a record-level note, separate from the international pensions service's notes, stage progression and deadlines. Linked customers use the same CRM contact history as the other tabs; unlinked customers use the authorized customer-notes route. See `crm-lead-comments.md` and LaunchingStack `docs/engineering/systems/crm-lead-comments.md`.

## Service workflow business specification

Read the latest user-maintained [International pensions client workflow specification](https://docs.google.com/document/d/1TtiqQYsh5os8J_DDI916e5L9vSAeTlwP3eWhh-nm1r8/edit)
before changing service stages, agent actions, client-triggered events or their
resulting tasks, messages and automations in `/admin/crm/?tab=allCustomersView`.

Created 7 November 2026, this is a **draft template** for existing-client service
delivery, separate from the WhatsApp lead-qualification funnel. Examples and
`[TO DEFINE]` fields are not approved requirements or implemented functionality.
Fetch the live Google Doc rather than relying on an old copied version. A client
may have multiple service files with independent progress. If the document cannot
be accessed, report the gap rather than inferring its requirements.

The contract below describes existing functionality; it does not establish that
the proposed service workflow is live.

Backend counterpart: `LaunchingStack/docs/systems/crm-all-customers-view.md`.

## Existing frontend and API contract

### Manual international pensions service cases

The Services column in each customer list opens `InternationalPensionCase.tsx`.
It shows the 21-stage user-defined UK–Romania workflow, supports additional work
countries with years/months, initial CFN901 fields, document references, manual
verification, tasks/due dates, notes and recent audit history. Stage changes are
manual and require saving dirty form changes first. Existing booking and lead
actions are preserved; the new controls are only rendered for customer lists.

`src/lib/internationalPensionCases.ts` calls:

- `GET/POST /justproveit/admin/crm/customers/{customerId}/international-pension`.
- `POST /justproveit/admin/crm/international-pension/summaries` for at most 50 IDs.

Writes use an unchanged UUID request ID for retries and optimistic `expectedVersion`.
409 errors preserve the unsaved draft; the user explicitly reloads/reconciles.
UK date inputs convert to UTC independently of the workstation time zone.

Opening requires manual first-payment confirmation, associated sale and plan.
The selling agent is read from that sale or manually confirmed if unknown;
payment confirmation does not assign the confirming agent as owner. Backend
gates require signed authority and postal evidence before marking CFN901 posted,
ordered major stages, decision review/explanation and final client approval.
No new automatic emails, WhatsApp messages or reminder timers are enabled.

Backend implementation: `LaunchingStack/docs/engineering/systems/international-pension-client-workflow.md`.
Tests: `node --test tests/international-pension-case.test.cjs tests/crm-lead-search.test.cjs`.

Frontend implementation: `src/components/AllCustomersView.tsx`, client `src/lib/allCustomers.ts`, tab `allCustomersView` in `/admin/crm`. The matching backend API is implemented in LaunchingStack (`crmCustomers.js`, `justProveItCrmCustomers.js`) with the contract below.

## Endpoint

`GET /api/justproveit/admin/crm/customers?scope=inbound|all&name=&phone=&email=&limit=50&offset=0`

Use existing JustProveIt CRM authorization and tenant isolation. Never trust caller tenant IDs. Accept only `scope=inbound|all`, validate offset >=0 and limit=50. All three filters are combined with AND. Name and email are case-insensitive substrings; phone uses canonical normalization, with partial digits allowed for filtering. Parameterize every query. Pagination and totals apply after filtering, with stable sorting (latest received inbound contact descending for inbound; contact creation descending for all; contact UUID as tie-breaker).

`all` means all canonical customer/contact records, not only paying customers, leads with bookings, or contacts from the last seven days. No date range is requested. `inbound` means a customer has ever sent an email or WhatsApp message, or made an inbound telephone call. Include missed inbound calls; exclude outgoing/manual outbound calls, sent emails, queued outbound messages, and delivery/status callbacks. Deduplicate per canonical contact before counting/pagination. Include customers without bookings. Preserve unmatched sender identities for reconciliation rather than guessing by phone suffix/name.

Return:

```ts
{
  scope: 'inbound'|'all', total: number, limit: 50, offset: number,
  warnings?: string[],
  rows: [{
    contactId: string, name: string, phone: string|null, email: string|null,
    createdAtUtc: string|null,
    lastInbound: {channel:'email'|'whatsapp'|'call', atUtc:string, source:string|null, text:string|null}|null,
    booking: ScheduledCallRow|null,
    firstCallAtUtc: string|null, lastCallAtUtc: string|null, callCount:number|null,
    firstCallCode: string|number|null, lastCallCode:string|number|null,
    lastWhatsApp: {atUtc:string,direction:'inbound'|'outbound',source:string|null,text:string}|null
  }]
}
```

`booking` uses the existing scheduled-calls row contract, including the real intent ID, appointment version and action flags. Choose the next active booking, otherwise the latest historical booking. Never invent a booking to enable row actions. Call metrics cover all historical real calls for that customer, deduplicated by provider call ID; first/last codes refer to the same first/last calls. Latest WhatsApp is all-time, deduplicating mirrored provider messages and excluding unsent queue entries. Give explicit source/provider names. Null means unavailable, zero means known zero. Use warnings if a data source is incomplete; fail rather than silently excluding a channel from the inbound list.

## Existing UI behavior preserved

Both sections have independent filters, refresh, cancellation, totals and pagination. Each page has at most 50 customers. Name opens `/crmdispatch?phone=...`; a booked customer's phone opens the existing full phone history. Without a booking the phone opens CRM details. Booking actions appear only with a real booking.

## OZ email ingestion investigation

Read-only Azure function inventory confirms a deployed `adminInboundEmails` GET endpoint at `justproveit/admin/inbound-emails`. This proves an inbound-email reading surface exists, but does NOT confirm that OZ is currently ingesting emails, which mailbox is covered, or its freshness. No OZ-specific ingestion timer was identified by function-name inventory. Verify the actual ingestion job (including external jobs), successful recent runs, source mailbox and latest ingested received-at timestamp before claiming OZ ingestion works. Never invoke send endpoints or connected email accounts to investigate. Do not count outbound Resend delivery receipts as received customer email.

## Acceptance

- Each inbound channel alone qualifies a customer; outbound-only never qualifies.
- Repeated email/WhatsApp/call records and multiple identities/bookings still produce one row per contact.
- Customers without bookings and without inbound contact appear in all, never disappear due to inner joins.
- Name/phone/email filters, combined filters, 0/1/50/51/100 rows, stable page boundaries and accurate filtered totals.
- Cross-tenant access denied; queries parameterized; no tokens/message provider secrets returned.
- First/last calls and codes match, missed inbound included, outgoing-only excluded from qualification.
- Source failures explicitly reported; OZ ingestion verified with real job state before enabling email qualification.
- Frontend 404/501 reports unavailable service instead of misleading empty lists.

Read-only live checks on 29 October 2026: the proposed `/justproveit/admin/crm/customers` route returns HTTP 404; the existing `/justproveit/admin/inbound-emails` route returns HTTP 401 without authentication. No customer messages were read or sent.

## Implementation and source verification

User authorized backend changes on 29 October 2026. Backend tests and isolated SQL fixtures cover received emails, WhatsApp, inbound calls, outgoing-only exclusions, canonical deduplication, tenant isolation, filters and pagination. Live read-only queries found 31,080 contacts and 5,926 with recorded inbound contact at verification time.

Email coverage is explicitly limited: JustProveIt had zero Resend inbound email records; Mediatel stored 3,625 historical email tickets, latest 14 January 2025. No continuous OZ mailbox ingestion was found in backend processes. GenericReports Gmail access is on demand, while OZ campaign/reply audit records describe outbound mail. The view displays this coverage warning. It does not claim that current OZ mailbox emails are included.

## Client definition correction

Membership now comes exclusively from tenant-scoped `wix.ozClients`. Deduplicate by trimmed lowercase email; if missing, normalized phone; if both missing, the original row ID. CRM-only contacts do not qualify. Use the latest OZ row for display details, earliest OZ creation date for becoming a client, and retain all phones from grouped OZ rows for matching/filtering. Exact email links CRM contacts for bookings/history; phone fallback applies only to clients with no email. OZ clients without canonical CRM links still appear. The API row identifier identifies the client group; nested booking IDs remain real CRM IDs.

## Customer list filters (7 November 2026)
Customers who contacted us requests `inboundDays=7`, filtering the latest inbound event before count/pagination. All customers requests an explicit `service` filter: empty selection returns only the service catalogue and zero customers. Service and optional status filters apply to the same sale/service entry before deduplication-aware pagination (10 rows). International pension status uses the current major case stage (or closed); other services use recorded sale status, with untracked fallback. Unknown legacy services are shown explicitly, without guessing. Lead lists retain their existing behavior.

## Manual appointments before 10:00 UK (9 November 2026)

New Lead MANUAL_BOOK, contact Book a Call and manual rescheduling ask for an extra confirmation before submitting a time earlier than 10:00 Europe/London. Cancel preserves the form and sends no request; OK submits confirmEarlyAppointment=true for the selected date/time. The backend validates the explicit boolean and records the override in booking/action history. Future-date, DST conversion, stale-booking and idempotency protections remain. Automatically offered appointment slots still begin at 10:00.

### WhatsApp photo history (9 November 2026)
Phone history WhatsApp events may include `image: {mediaId, mimeType, name}`. Both contact and booking histories display lazy-loaded photo previews and an enlarged view, fetched with the CRM bearer authorization from `contacts/{id}/history/media/{messageId}` or `scheduled-calls/{id}/history/media/{messageId}` on the canonical backend. Blob URLs are revoked on unmount or target changes; credentials are never placed in image URLs. Unavailable provider media shows a clear message and retry button. Existing conversations use their saved Mediatel media metadata without backfill.

Call transcripts may return `status: budget_paused` under the shared USD 60 transcription spending guard (raised 19 November 2026). The timeline explains that processing is paused and requires administrator review; it does not describe this as missing audio. Eligibility now includes all agents when a client's appointment date/time is in the inclusive 48 hours preceding call start; summaries and full transcripts retain their existing display.
## Customer creation date filter (2026-11-09)

Both customer sections expose "Became a customer (UK dates)" From/To date fields. Apply filters resets to page one; Clear removes the range. The API query uses optional `customerFrom`/`customerTo` (`YYYY-MM-DD`), inclusive Europe/London calendar dates, combined with all other filters. The backend filters the grouped customer creation timestamp before totals and pagination; either bound is optional. Invalid or reversed dates return 400. Rows without a creation date are excluded when a bound is active. Lead views are unchanged.
## Agents spoken with (2026-11-09)

Both customer sections show a single Agents spoken with column alongside Became a customer. `agentHistory.lastBeforePurchase` identifies the last positively recorded agent conversation before the displayed customer creation/purchase timestamp. `agentHistory.recentAgents` lists all distinct recorded participants in the rolling past 30 days up to now, with each agent's latest conversation date, including post-purchase calls. Dates display in UK time. The API supplies UTC timestamps and stable agent IDs; absent history is shown as No recorded conversation(s), or Purchase date unavailable for an unknown cutoff. Talk-time evidence excludes unanswered/test/voicemail records; transferred participants are included. On a shared last call, the positively recorded primary agent wins, otherwise the participant with highest talk time then smallest agent ID. The backend filters/enriches only the selected page and preserves current service ownership and lead lists.
## All services by default (2026-11-09)

The All customers list loads immediately with All services selected. Empty `service` means no service restriction, retaining all other filters and 10-row pagination. Selecting a service enables its status filter; returning to All services resets status and page. Clear restores All services. This supersedes the earlier requirement to select a service before displaying customers.

## Production self-hosted WhatsApp inbound history

NEXT_PUBLIC_WHATSAPP_GATEWAY_CRM=true exposes the authenticated gateway review
inbox and record history. Production uses the normal MSSQL backend and existing
full CRM lists/timelines, without the test preview read-only overrides. Server-side
latest inbound and WhatsApp summaries include matched live gateway messages before
filtering/paging; timelines preserve other providers and calls. Unknown/ambiguous
senders require review/linking to an existing record. Gateway sending/automatic
replies remain disabled; existing Meta routes and composers are unchanged. No
Postgres test records/history are migrated into production.

## Observed calls, backups and gateway alerts

The WhatsApp inbox loads authenticated operations and recent call endpoints.
Contact/appointment timelines label these as WhatsApp Agenti calls, separately
from dialler calls/messages, with unknown shared-account agent and null duration
unless acceptance/termination were observed. Only observed events are displayed;
other linked-device outgoing calls may be absent. Calls create no service tasks
or workflow transitions and no audio is recorded.

The operations panel polls while visible and reports stale/disconnected workers,
eligible callback failures, uncertain sends and failed/overdue backup restore
checks. API failures never display an all-clear state. These are CRM dashboard
alerts only. Daily archives are local to the same host, retain seven verified
copies and need separate protected recovery configuration/key for restoration;
o off-host backup or external notification delivery is configured.

Manual bank transfers: the shared per-lead action controls expose Confirm bank payment. The authenticated form loads existing purchases, requires service/amount/currency/payment date/reference/plan and explicit receipt verification, and closes after verified save. The paginated history displays bank transfers separately from Stripe. Client classification refreshes through the normal purchase read model; opening a service case remains manual. Backend contract: docs/systems/crm-manual-payments.md in LaunchingStack.


## Royal Mail history entries (30 November 2026)

CRM history includes a separate royal_mail event per tracking number from authenticated Royal Mail confirmations. Each row shows receipt time, tracking number and a clickable canonical Royal Mail tracking URL. Postage purchase does not confirm collection or delivery and does not advance stages. Existing held receipts can be displayed through a unique full-name/customer-email match, respecting any recorded service-file address; ambiguous names stay hidden. This read-only projection does not rematch notification records, release held messages or send anything. Entries participate in global history pagination.


### Manual postal confirmations (30 November 2026)

The Postal steps action records Envelope Posted to Client; Client posted the envelope to IPC; Client confirmed IPC confirmation. Each is an explicit, one-time confirmation with authenticated actor and UTC confirmation time (shown in UK time). These facts are available without a tracked label and do not automatically complete service stages or send messages. The internal endpoint accepts action=postal, step=posted_to_client|posted_to_ipc|ipc_confirmation and a request UUID. Contact-lock persistence stores a note with postalStep; both request and step deduplication prevent duplicate confirmations. Customer rows resolve/create their plain CRM identity through the existing customer-notes rules. No imported sale data is rewritten.


## Automatic carrier delivery checks (30 November 2026)

The `royalMailDeliveryTracking` timer runs at 00:15, 06:15, 12:15 and 18:15 UTC. Live polling requires all four server settings: `ROYAL_MAIL_TRACKING_ENABLED=true`, approved `ROYAL_MAIL_TRACKING_CLIENT_ID`, `ROYAL_MAIL_TRACKING_CLIENT_SECRET`, and `ROYAL_MAIL_TRACKING_TERMS_ACCEPTED=true`. Secrets stay in managed runtime configuration. The terms flag may only be set after the business accepts the Royal Mail API terms during onboarding. Without the connection the job does no database/provider work, and CRM postage rows explicitly show that automatic delivery checks await a Royal Mail connection. No live delivery checks were activated by the code release.

The official server-side Tracking V2 summary endpoint is https://api.royalmail.net/mailpieces/v2/summary (documented at https://developer.royalmail.net/index.php/product/175625/api/76888). GET requests carry the client-ID/client-secret headers and X-Accept-RMG-Terms=yes. Each request includes at most 30 saved references; the worker handles at most three batches per run, oldest checked first, under a distributed job lock. Check the approved subscription quota before enabling. Redirects are refused, requests time out, and authentication/rate/provider errors stop further batches. Only references from authenticated ingested postage receipts are checked.

Checks update only `RoyalMailNotifications.DataJson.deliveryTracking`, preserving identity links and email/WhatsApp states. Carrier category, event code, carrier event time, last checked time and next check time are stored; raw payloads, signatures and credentials are not stored in CRM. Only an explicit Delivered category with a valid carrier timestamp creates a separate `royal_mail` / `delivery_confirmed` history event. Its date is the carrier delivery time. Attempts, collection-point delivery, returns, missing references and failed lookups never imply delivery. Delivered records are terminal, stop polling and cannot regress on later errors. Updates cannot duplicate the delivery history row.

CRM history retains the original postage event and tracking link, shows the latest check status/time, and adds Royal Mail confirmed delivery separately. Manual postal confirmations and service stages are not automatically changed. No client messages are sent by this worker. The authenticated Royal Mail status endpoint includes a safe `tracking` connection state without credentials.

Activation prerequisite: obtain business Tracking API approval through https://developer.royalmail.net/start, register the application and configure its approved credentials/terms acceptance securely. Verify a real response and the account quota before enabling the timer.

### Resend delivery history (1 December 2026)

The shared phone/email history shows each system email recipient, provider-confirmed delivery status and expandable Resend event timeline, including bounces and separate resend receipts. Acceptance is not delivery; delivery is recipient-server acceptance. See the CRM email history contract for matching, event chronology and access rules. These events do not advance manual service stages or trigger messages.


## Official institutional email (1 December 2026)

The shared CRM actions offer **Trimite Email Oficial** for every tenant-owned, non-merged CRM contact/lead, including All leads CRM, without requiring a purchase or client status. Phone-only leads can open the composer; a saved email is still required before sending so CRM email history remains associated with the lead. Customer rows without a canonical contact use the existing customer-note identity resolver; opening the composer creates no identity. CRM access permission is required for GET and POST, and eligibility is rechecked on send.

The composer loads PI_COVASNA_FIRST_EMAIL with the client's name, an editable suggested subject and body. To is entered manually; CC defaults to the customer's saved email and can be edited/removed. A saved customer email is required. The October CFN901/IPC statements remain editable template text for the agent to verify, not automatically inferred facts. Up to 10 attachments with a combined decoded size of 10 MiB are accepted as base64 with strict size/name validation. Files can be selected in multiple batches and removed individually; invalid selections preserve existing attachments. The agent explicitly confirms recipients, text and attachment before sending.

Authenticated endpoints: GET/POST /justproveit/admin/crm/{contacts|customers}/{id}/official-email. POST takes requestId, confirmed=true, to, cc, subject, text and attachments [{filename,content}]. Delivery uses only the tenant's configured Resend sender through the durable direct-email claim; attachment identity and the client/actor association are bound to that request. Known failures and uncertain outcomes do not silently resend. A replay returns the persisted provider receipt. UI locks the payload after submission and uses the same request for receipt/history verification.

Acceptance is reported as accepted, never delivered. The full message, actual To/CC, attachment names and actor are archived in CRM email history; a server-only client association preserves visibility if CC is removed without listing the client as an actual recipient. Resend event history uses the stored actual recipients. If archival fails after provider acceptance, the UI reports acceptance and offers safe receipt/history verification, not a new send. Attachment bytes are sent to Resend, not retained as a new downloadable CRM document. No service stage advances and no email is sent merely by deploying this feature.


### Official email sender and Covasna default (1 December 2026)

Official institutional messages use the server-fixed From and Reply-To adriandefta@proveitweb.co.uk (Adrian Defta), through Resend. The composer cannot choose/spoof the sender. The identity is bound to the durable delivery request and recorded from the provider receipt. Other tenant email routes keep their configured sender. CRM system-email history accepts this exact additional address, not the entire proveitweb.co.uk domain.

PI_COVASNA_FIRST_EMAIL now prefills To with covasna.pi@cnpp.ro; agents can edit it. Client CC remains editable/removable. The sender is shown in the composer. The sender requires Resend domain verification; see LaunchingStack/docs/operations/proveitweb-resend-dns.md for the prepared Wix records. A domain pending verification is not a confirmed working sender, and there is no mailbox or alternative-sender fallback.

### Gmail Sent archive (1 December 2026)

Official institutional emails are still delivered exclusively by Resend. The existing five-minute mailbox worker additionally archives confirmed official Resend receipts in adriandefta@proveitweb.co.uk Sent using Gmail messages.insert, not messages.send. The sender mailbox must reconnect once to grant gmail.insert alongside the existing gmail.readonly scope; oz remains read-only. Email history connections shows readiness. Available earlier official receipts are included automatically. Copies retain original participants, date, Message-ID, text/HTML and attachments (up to the official 10 MiB limit). No CC/BCC delivery copy is sent to achieve this.

Each original EmailLogs receipt stores gmailSentCopy state without changing its delivery status/content hash. A conditional database claim prevents concurrent insertion. After a lost Gmail response the worker searches Sent by Message-ID; it never repeats an uncertain insert. Definitive Google rejection can retry archival only. Missing provider originals are marked Unavailable; uncertain Processing markers need reconciliation if the copy never appears. Copied messages carry X-Proveit-Resend-Receipt and are excluded from re-import as duplicate CRM events. Gmail archival failure never resends the original email or advances client stages.

### General private pension authority template (updated 7 December 2026)

PRIVATE_PENSION_LOA replaces PRIVATE_PENSION_LOA_NEST in the selector. To is blank for the chosen pension provider; client name and editable CC still default from CRM. The English letter refers to their pension and policy/member number, asks for a current statement and employer contribution history where applicable, and contains no NEST-specific wording or assumed call today. Agents complete title, NINO, DOB, address and employer placeholders and attach the signed authority. Up to 10 files with 10 MiB combined decoded size can be added across selections and removed individually. Explicit review, the fixed Resend sender, request-bound duplicate protection, CRM history and asynchronous Gmail Sent archival are preserved. Selecting or deploying the template sends nothing.

### Employment certificates official email (3 December 2026)

PI_ADEVERINTA_VECHIME leaves To empty for manual entry, retains the editable saved-contact CC, and fills the CRM name in the introduction and identity list. The subject and Romanian letter are the user-provided employment, income and working-conditions request. Company, CNP, dates, role and department remain editable placeholders. The supplied Hunedoara archive paragraph is retained and flagged for review in optional template.guidance, which the composer displays before its legacy template hints. Sender, Resend-only delivery, attachment, CRM history and Gmail Sent archival use the existing reviewed official-email flow. Template selection and deployment send nothing.

### Cancel scheduled manual WhatsApp replies

Shared contact and booking message cards use server-provided scheduledReplyId, scheduledReplyContactId and canCancelScheduledReply. Eligible scheduled parent rows show a deletion button and confirmation. DELETE /justproveit/admin/crm/contacts/{originalContactId}/scheduled-replies/{messageId} uses CRM bearer authorization. The server locks the tenant/source-scoped row and refuses cancellation (409) once dispatch was claimed or a child/provider attempt exists.

A verified success has action cancel-scheduled-reply and matching contact/message IDs with status cancelled. The card shows cancellation actor/time and retains text/attachments in history. Current-login histories are invalidated, including in-flight stale reads. Failed/uncertain requests never show cancellation success; the same DELETE can be retried safely. Already-claimed conflicts require a history refresh. Replaying an original scheduling request for a cancelled row preserves the draft and shows cancellation rather than scheduling success. No client/service stage transitions result from cancellation. No live message is cancelled by deployment or synthetic tests.
# Sales tab: new clients

The **Contacte și asocieri** button on each Sales row opens a related-contact review, with all matching emails/phones and contact IDs, plus tenant contact search. Users may preview and confirm either a protected merge into a chosen surviving file or an identity-only reassignment to one chosen contact. Missing phone numbers can be added through assignment. Identity-only changes retain separate files and preserve their payment/message histories. The list and call attribution reload after a confirmed action. Endpoint: authenticated `/justproveit/admin/crm/sales/identity-review` (GET review/search; POST preview-assignment/assign/preview-merge/merge). Confirmation, stale-state hashes, idempotency and audit are enforced by the backend. No automatic merges or messages.

The separate `tab=sales` view now uses authenticated `GET /justproveit/admin/crm/sales/new-clients`, showing one lifetime client rather than payment rows. First paid purchase/manual payment or active/trial subscription establishes acquisition; repeat payments do not create rows. It displays contact identity, first CRM lead date, conversion/payment history, rolling 30-day Mediatel talk totals, per-agent minutes and expandable call details. The Sales tab explicitly requests the 30 days before conversion by default, as selected by the user; a selector also supports the latest 30 days. Acquisition-date filters apply after lifetime grouping; pagination counts clients. Missing/ambiguous phone matching and vendor failures are explicitly unavailable, not zero. No owner assignment or service-stage changes. Backend source of truth: `docs/systems/crm-new-clients-sales.md` in LaunchingStack. Existing all-customers and legacy sales APIs are preserved.
