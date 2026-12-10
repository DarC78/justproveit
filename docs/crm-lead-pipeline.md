## Shared actions and ToInvestigate (15 November 2026)

Lead Pipeline, All Leads and InboundContacts render LeadPipelineRowActions, preserving the superset of existing contact, note, WhatsApp, ASAP, ordinary booking, booking-management and pipeline controls. All Leads obtains current authenticated pipeline metadata before enabling versioned controls. Mark event as handled is available on all three views.

ToInvestigate opens a text dialog with ToInvestigate and Cancel. It adds an independent metadata flag, with an optional clear action. No lead status, stage, booking, queue or automation changes. Lead Pipeline has a separate ToInvestigate view; flagged leads retain their ordinary stage and can appear in both. The flag view includes ended, future-dated and out-of-cohort leads; merged contacts stay excluded. Common source/search/inbound filters still apply. Backend contract: docs/systems/crm-lead-pipeline.md.

# Lead Pipeline

## ToAdrian and pipeline controls (11 November 2026)

ToAdrian follows AgreedToBuy and precedes clients, with the same first UK date/time column and P0–P5 presentation. Received files/photos route eligible non-clients into ToAdrian automatically; automatic existing clients remain in clients. Historical evidence recalculates on read.

PipelineLeadControls is rendered in every pipeline category, including the shared ScheduledCall table through its optional extra-actions renderer. Assign pipeline stage offers Automatic, AgreedToBuy, ToAdrian and Client. Manual selection overrides computed classification until cleared. AgreedToBuy and ToAdrian assignments put the lead first as manual P0 (also before other rows in All). The service/client purchase records and bookings are preserved. Explicitly reassigning the same stage can re-pin P0.

P0 rows also expose Mark as handled. This uses the new metadata-only pipeline-control API, not Solve. The request carries the displayed incoming timestamp and pipeline version; retries retain the same request ID/payload. Handling clears only the current incoming/manual alert, retaining the stage. New incoming contact can reactivate P0. A stale assignment from another agent returns a conflict rather than silently being overwritten. Successful changes refresh the list with the user's filters intact. No message is sent and no appointment/reminder is cancelled.

## AgreedToBuy priorities (11 November 2026)

AgreedToBuy adds Date / time (UK) as its first column, showing the backend-selected priority timestamp plus P0–P5 and a reason. Next Action Dates are date-only and display “No time set”. Backend priority order is applied before pagination: P0 client reply after our latest contact (light red, newest first); P1 today's appointment over 30 minutes overdue without call/WhatsApp follow-up (red, oldest first); P2 overdue Next Action Date (red, oldest first); P3 appointment within 30 minutes or upcoming, including future days (green, soonest first); P4 today/future Next Action Date (green, soonest first); P5 remainder (no background, latest activity first). First matching priority wins. The 30-minute threshold uses the scheduled appointment time, not booking creation.

AgreedToBuy includes future appointments/action dates even with the general future-date checkbox off so P3/P4 are usable. Source/inbound/search filters, saved selections, linked history and contact/booking actions remain. Priority colours override ordinary Next Action Date colours in this stage only; other stages are unchanged. Load/Refresh and successful actions reload priorities, with source data in the backend rather than browser-only page sorting.

## Activity eligibility and clients (11 November 2026 — current rules)

The old first-received-in-60-days rule is replaced by actual calls (any outcome/direction) or incoming/outgoing WhatsApp activity in the past 60 elapsed days. Old active contacts qualify; a new contact or appointment alone does not. Car-finance-only clients are excluded. Other and mixed-service clients appear exclusively in `clients`, displayed after AgreedToBuy, while classification prioritizes clients above all lead stages. Unidentified purchases remain explicitly unidentified.

Clients adds Purchased service (All purchased services by default), saved in the existing per-user browser preferences. Purchase services and individual purchase dates are displayed in an additional column; contact history/actions and other ordinary columns remain. Dates use UK time and the CRM's existing recorded sale date. Last qualifying call/WhatsApp activity is also displayed. Older scope/exclusion statements below are superseded by this section. No client service workflow, messages or operational status changes are performed by this view.

## ScheduledCall daily view (11 November 2026)

Selecting ScheduledCall displays ScheduledDate, defaulting to today in Europe/London on each page load (not persisted). The server filters appointments by that date before pagination. This stage reuses ScheduledCallsTable in pipeline mode with nine columns: UK call time, name and lead source, agent assignment, linked phone/history, shared coloured call/callcode history, became a lead, booking creation, combined inbound/outbound WhatsApp messages on the booking date, and the identical booking actions plus internal comments. Other pipeline filters remain applicable. The existing Scheduled calls tab keeps its full original columns.

CRM `/admin/crm/?tab=leadPipeline` displays automatically calculated pipeline statuses for non-client contacts first received within the past 60 days. Backend contract: `docs/systems/crm-lead-pipeline.md` in LaunchingStack.

Status priority: `AgreedToBuy`, `SimulationDone`, `SimulationInProgress`, `newLead`. Contact/enquiry operational statuses remain unchanged. The page provides counts, bucket filtering, name/email/phone search, 30-row pagination and expandable contact history. Refresh recalculates evidence and removes contacts that have become clients.

No client workflow changes or outbound messages are triggered by this view. WhatsApp completion requires delivery/read evidence for the final simulation result, not just calculation or provider acceptance.

Rows reuse `ContactActions` and, where a booking exists, `BookingActions`, as in All Leads CRM. Contact controls include Reply on WhatsApp, Solve, Add comment, New ASAP and Book a Call. Note summaries and Next Action Date colours use the existing shared hook. Successful actions reload the filtered pipeline; filter selections stay unchanged.

“Show Leads Scheduled in the future” starts unchecked. The default hides active contact schedules or Next Action Dates after today in UK time; no date, overdue dates and today remain visible. Cancelled/completed schedules do not hide leads. Checking includes future-scheduled leads and updates counts/pagination. The setting persists in this browser; Clear resets it to unchecked. Note saves also refresh the pipeline so a future Next Action Date applies immediately. The Evidence column displays the next contact date where available.

Lead source and Pipeline status selectors, plus the numeric “Inbound contact in the last X days” filter, are saved for the signed-in user in this browser and restored before the initial request after reload. Empty days displays N/A (no inbound restriction); 1–365 days requires an incoming call or incoming WhatsApp message. Missed calls qualify as inbound contact. Outbound communication, email and SMS do not. Changing source/days or refreshing preserves the chosen pipeline status. Clear is an explicit user reset. Counts respond to the non-status filters; each page contains at most 30 matching leads.

Pipeline follow-up (10 November 2026): phone-history controls are visibly blue and underlined, with keyboard focus styling. newLead and SimulationInProgress use descending latest inbound WhatsApp/call time, before pagination, with no-inbound leads last. The earlier SimulationDone booked-call filter below was superseded by ScheduledCall on 11 November. Unchecked hides active future calls and past/today bookings with no meaningful agent call on/after the UK appointment day. Checking restores these rows; future Next Action Dates still obey the general scheduling checkbox. Cancelled, closed, solved and completed bookings are ignored. Received files/photos now count as AgreedToBuy evidence for non-client leads, including historical records. Display the received-file timestamp. A later explicit closure still clears agreement. No operational status is overwritten. Clear resets both checkbox preferences.

ScheduledCall (11 November 2026): fifth pipeline status, with priority AgreedToBuy > ScheduledCall > SimulationDone > SimulationInProgress > newLead. All retained valid manual/Calendly bookings qualify (past/today/future, including completed or cancelled history) unless agreement/document evidence makes the lead AgreedToBuy. Existing non-client 60-day cohort limits remain. Historical classification is recomputed without mutating operational statuses. Recorded appointment date/status are displayed. ScheduledCall always includes future-booked leads regardless of the general scheduling checkbox; other filters still apply. The redundant SimulationDone call-booked checkbox is removed; legacy saved values/API flags remain compatible. New status selections persist across reload.

### ScheduledCall future bookings
With Show Leads Scheduled in the future unchecked, only ScheduledDate is shown. Checked includes the selected UK date and every later booking, with date/time shown in the first column. Existing stage eligibility and other filters remain in force.

ScheduledCall rows show the full UK booking date/time plus Today, Tomorrow, Day after tomorrow, In the future (or In the past). Today's appointments strictly over 30 minutes overdue are pale red; dates from tomorrow onward are pale blue; remaining rows have no booking background. These booking colours replace note-date colours in this pipeline view and refresh every 30 seconds. The separate Scheduled calls and Attention tables retain their existing styling.

### End Lead
Every pipeline row offers End Lead with a required reason. This sets a separate flag and preserves the displayed stage, appointments, reminders and operational status. Ended leads are hidden by default. Show ended leads includes them in every stage (existing filters still apply); the selection is saved with the user's other pipeline filters and Clear resets it off. Ended rows show the reason and actor plus Reopen Lead. Reopening clears the flag and resumes automatic/manual classification. End and reopen refresh the list immediately and send no messages.

Pipeline tables omit Service / source, Pipeline status and Evidence columns. Stage selectors and classification behavior remain available. The P0 action is labelled Mark event as handled. Next Action Date in Actions is 16px bold.

Future Next Action Dates (tomorrow onward, UK calendar date) take a pale blue row background across the pipeline, including AgreedToBuy, ToAdrian and ScheduledCall. This colour overrides the row's priority/booking background; priority labels and ordering stay unchanged. Other dates retain their existing priority/booking colours. Loaded note summaries take precedence over the list date, including an explicitly cleared date.

ScheduledCall overdue red is cleared when the report confirms at least one meaningful call on/from the UK appointment day, or the booking is marked On WhatsApp Business / Solved on WhatsApp. A_DEMARAT_SINGUR qualifies as a meaningful connected call. Unanswered, voicemail and no-audio attempts do not clear it. Future booking blue and future Next Action Date blue remain in force. This changes display only; stages, appointments and callcodes are unchanged.

### Clients priority display
Clients has a first Date / time (UK) column with priority and reason, alongside purchased services/dates. Order is P0 incoming contact awaiting response/handling (red), P1 Next Action Date due today or earlier (red), P2 no valid Next Action Date (yellow), P3 future Next Action Date (blue). For clients the priority colour wins over the generic future-date colour, so a pending P0 remains red. Mark event as handled clears the current event; a later incoming event can make it P0 again. The existing future-schedule checkbox and other saved filters continue to apply.

WhatsApp Agenti shared-number messages can be associated with up to three CRM leads. Every selected lead sees the same message and receives its incoming/document evidence; the gateway inbox displays the selected histories. More than three matches are ranked by latest prior incoming WhatsApp/call activity. Manual message correction replaces the complete shared selection.
# Paginated lead history

Lead and scheduled-call history uses backend pages of 25 combined events (calls, WhatsApp, email subjects and Stripe). Previous/Next requests the selected `page` from the history API; changing pages replaces the timeline, while the WhatsApp composer remains available. Page-specific cache keys prevent one page replacing another. Paged timelines do not independently fetch email/Stripe lists, so the page remains capped at 25. Email bodies and photos still load only when needed.
## Fast list loading

The pipeline endpoint returns a precomputed cohort, still filtered/sorted/paged on the backend. Source reconciliation refreshes in the background; the visible page checks for a newer model every 30 seconds. The actual snapshot time stays visible, with an explicit warning if background refresh is delayed. Current stage, handled/end and Next Action Date metadata is checked live. Background reloads keep the existing rows and open history; changing filters/pages shows a loading state until the matching result arrives. History is still fetched only when opened.

## AllWhatsAppMessages — initial per-message version (12 November 2026)

The CRM tab key and label are `AllWhatsAppMessages`, next to Lead Pipeline. It lists incoming WhatsApp messages linked to JustProveIt CRM contacts, with Date (Europe/London), CRM Lead (expandable history), Phone, primary Email, Message, LeadStatus, Agent and actions. Default: all dates and all completion states, newest first, 50 events per page. Search covers lead name, phone, email, message, agent and stage. Optional inclusive UK-calendar date range and All/Pending/Done filter.

Sources: incoming Mediatel conversation messages, legacy native WhatsApp rows whose sender matches a tenant CRM phone, and matched WhatsApp Agenti messages for the configured tenant/account. Gateway shared-phone links use authoritative ContactId/ContactIdsJson assignments. Mirrored Mediatel provider IDs are deduplicated per lead; unlinked contacts and merged leads are excluded. A shared message can appear for each verified associated CRM lead, with separate completion state. Explicit internal identities remain excluded except when searched. Mediatel agent is the recorded message agent, falling back to the ticket's current assigned agent; unavailable agent details are labelled Unassigned / not recorded.

LeadStatus uses the existing pipeline read model with live manual controls. Leads outside that cohort are labelled Outside current pipeline, unless a valid manual assignment exists. Change Lead Status reuses the existing versioned/idempotent pipeline-control endpoint: Automatic, AgreedToBuy, ToAdrian, Client. Ended leads must be reopened in Lead Pipeline before changing stage; incoming events may be marked handled while the lead remains ended.

`GET /api/justproveit/admin/crm/all-whatsapp-messages?search=&from=&to=&completion=all&offset=0` returns rows, total, offset, limit (50), asOfUtc and warnings. Each row includes a stable messageKey, contactId and current pipelineVersion. Both read and write require JustProveIt CRM authorization; responses are private/no-store.

`POST` to the same endpoint with `{action:"done",contactId,messageKey}` freshly verifies the incoming message belongs to that tenant/contact. A locked transaction stores its completion actor/time in `crm.Contacts.RawJson.whatsappMessageCompletions[messageKey]` and adds an audit log. Repeating completion returns the first receipt. This acknowledges only that message for that lead; it does not send a reply, alter bookings/status, close the lead, or acknowledge the pipeline P0 watermark. Done events remain available in the All/Done filters. There is no new schema migration.

Vendor reads are cached for up to 30 seconds; CRM metadata/completions are read live. A failed source returns an error rather than silently omitting its messages. Pipeline classification failure is reported as a warning while manual assignments remain visible.

## CRM navigation and initial All Messages update (12 November 2026)

Primary navigation, left to right: Lead Pipeline, All Leads CRM, Lead Nou, All Messages, Agent Report, Other. Other is an accessible disclosure displaying the remaining existing CRM sections. Restricted/private-pension and gateway feature visibility is preserved. Existing deep links remain routable; AllWhatsAppMessages resolves to the new allMessages tab. Bare CRM URLs now open Lead Pipeline; legacy phone-only links still open lead details. Programmatic lead-detail navigation remains functional when Other is collapsed.

All Messages supersedes the WhatsApp-only tab and combines incoming WhatsApp Mediatel, WhatsApp Agenti and tenant-scoped app.InboundSmsMessages in descending chronological order. It keeps the existing columns, per-message Done action, status controls, UK date range, search and 50-row pagination. A channel filter supports all, mediatel, agents and sms. SMS uses ReceivedAtUtc directly, matches authoritative ContactId when present (otherwise the normalized sender phone), and shows ReplyAgent when recorded. SMS provider IDs are namespaced separately from WhatsApp and by SMS provider. Only records linked to tenant CRM contacts are returned.

The new authenticated endpoint is GET/POST /api/justproveit/admin/crm/all-messages. It accepts the same filters and completion payload as the existing endpoint, plus channel. The original all-whatsapp-messages endpoint retains its WhatsApp-only scope for compatibility. SMS completion uses the same locked, idempotent per-contact event ledger (legacy RawJson.whatsappMessageCompletions name) without changing SMS delivery/answer state, pipeline alerts or bookings. Combined-list completions use audit event crm.incoming_message_done. No new schema is required and no messages are sent.

## SMS in the shared lead history (12 November 2026)

The shared 25-event phone-history page also includes incoming app.InboundSmsMessages and outgoing wix.ozSMSCampaigns, globally sorted with calls, both WhatsApp channels, email and Stripe before pagination. All reads resolve the authorized tenant/contact or booking and match full normalized phones, never suffixes. Explicit incoming ContactId assignments take precedence over phone matching. Company WhatsApp number 447447707829 is excluded from phone aliases. SMS entries preserve the exact sender/recipient number, recorded author and provider outcome; accepted, queued, failed and unknown records are not labelled delivered. SMS read failure is reported without removing the other channels.

The response adds smsMessages (page count) and linkedPhones (server-verified contact/SMS phone aliases). A secondary-number SMS can open the correct lead history; calls/WhatsApp continue to identify their canonical number. SMS rows and history cards use distinct pink styling. Each incoming SMS has Reply via SMS. The composer displays a fixed recipient, requires message review and an explicit Send SMS click, then uses the existing authenticated manual-sms route. Success requires a provider message receipt and is labelled provider accepted, not delivered. Duplicate clicks are blocked; an uncertain/failed attempt is never automatically retried. Successful replies refresh the history. No messages were sent during feature verification.


## Grouped All Messages inbox and shared actions (12 November 2026)

The All Messages UI requests `GET /api/justproveit/admin/crm/all-messages?grouped=1`. It shows one row per CRM contact: all deduplicated incoming WhatsApp Mediatel, WhatsApp Agenti and SMS messages strictly after the latest confirmed outgoing message on any supported channel or saved phone alias. With no recorded reply, all available incoming messages form the batch. Contacts without any incoming message after their latest reply have no row. Completed meaningful calls end older incoming batches at call completion. Emails, unanswered/voicemail/no-audio attempts and active calls do not. A new client event after the call reopens the conversation even with a future Next Action Date. Contacts sharing a number retain separate CRM records; authoritative gateway/SMS assignments are preserved.

Reply evidence comes from positive Mediatel send/delivery/read receipts, accepted/sent/delivered/read local WhatsApp records with provider IDs, confirmed external Agenti sends, and successful SMS sends. Queued, processing, failed, unknown or future-dated attempts do not end a batch. A later read receipt uses the original outgoing-message time, not the read time. The Mediatel query materializes candidate provider IDs and hash-joins receipts once; it does not perform a per-message correlated receipt scan. A reply-source read failure fails the grouped request rather than silently guessing boundaries.

The Date column and ordering use the latest incoming message. The Message column renders the entire batch oldest first, with a UK date/time and channel on every message. SMS keeps its pink styling and a reply composer on the latest SMS for each actual sender number. Media placeholders still open through the existing lead history. Content is rendered as text, not HTML. Pagination counts 50 conversations, never 50 individual messages. Search and channel filters select whole batches; UK From/To dates apply to the latest incoming date. They do not split messages or change reply boundaries.

Both Lead Pipeline and All Messages use the same `LeadPipelineRowActions` component: existing ContactActions, PipelineLeadControls and applicable BookingActions. This preserves Reply on WhatsApp, Solve, payment recording, Add comment/Next Action Date, New ASAP, Book a call, End/Reopen Lead, Mark event as handled, stage assignment and booking-specific actions. Ending is disabled when the real pipeline classification is unavailable; no guessed stage is saved. A handled batch is derived from the shared pipeline handled-through timestamp (or all legacy message completions). Handling uses the displayed last incoming timestamp, so a new incoming message after that snapshot stays pending; it does not send a message or advance a service case.

Unparameterized All Messages requests and the legacy WhatsApp-only API retain per-message responses and the idempotent legacy Done mutation for compatibility. The grouped UI replaces its bespoke per-message Done/stage card with the actual shared Lead Pipeline controls. No database migration or automatic outbound delivery is introduced.

Returning leads retain historical stage evidence: a new incoming message does not restart them at newLead. Meaningful calls no longer expire after 30 days; the 60-day recent activity scope remains separate. Stage descriptions reflect this behavior.

## Scheduled calls and unresolved backlog (13 November 2026)

ScheduledCall displays the selected UK date (today by default), then older unresolved scheduled calls, with labelled sections and full appointment dates. The backlog puts **P0 first: a client returned after our recorded outbound call and still awaits a response**, with a P0 label beside the appointment time. Within P0 and the rest of the backlog, newer appointment times appear first. Sorting is applied by the backend before pagination. Selected-day calls retain chronological order; the future checkbox appends later bookings after the backlog. Existing pipeline filters and actions are preserved. Resolution follows the backend scheduled-call attention rules; Solved on WhatsApp removes an older appointment from the backlog. The page refreshes after actions and moves back to the last available page if the result shrinks.

ScheduledCall uses fixed 25-row pages: offsets 0, 25, 50, etc. Production SQL Server computes booking totals, grouping/order and OFFSET/FETCH against the indexed scheduled-call read projection, returning only the requested booking payloads. Other pipeline stages keep their 30-row pages. Appointment-specific solved/Business flags and cancellation/rescheduling are checked live; call/message evidence refreshes in the background. PostgreSQL staging retains its existing live reader.


## Handle incoming events for all leads — 14 November 2026

InboundContacts enables **Mark event as handled** for every displayed lead, including ended/closed leads, already-handled rows, non-P0 rows and leads outside the current pipeline cohort. The shared row action passes an explicit allowHandleForAllLeads option in this tab; other pipeline views retain their normal P0 visibility. The handle action is rendered outside the ended-lead branch. Reopen Lead remains a separate explicit action.

The backend permits handle on ended leads while continuing to reject stage/end changes until reopening. Handling records only the displayed incoming-through timestamp and actor in the existing versioned/idempotent control ledger. Closure reason/time/actor, manual stage, operational contact status, bookings, reminders, dialler settings and unrelated metadata remain unchanged. A later incoming event stays pending; handling does not send a reply, reopen the lead or advance a service case. Regression coverage includes both closed and ended flags, preservation, stale-version rejection, retries and both PostgreSQL/MSSQL fixture contracts.

Shared lead actions also include Add email / phone with explicit duplicate review and Book a call with Adrian. Adrian calls are 20 minutes, London time: Mon?Fri 10:00?20:00, Saturday 10:00?15:00, no Sunday. Availability comes from the backend Google integration; the browser never holds Google credentials. Timed-out reservations retry the same request and can be recovered by reopening the dialog. Confirmed bookings appear in ToAdrian; today?s calls appear above P0. Ordinary bookings are unchanged.

## InboundContacts chatbot colors (15 November 2026)

Chatbot replies keep incoming conversations visible; confirmed human replies still end the prior batch. The latest accepted chatbot question in the current session determines row color: green through 1 hour, yellow over 1 hour through 8 hours, red over 8 hours. Marked-handled conversations keep their existing green color; a new incoming event reopens them. No qualifying question and no handled status means No color. Show Category defaults to all categories with a blank value, followed by Red, Yellow, Green, No color. Filtering runs on the server before pagination; ordering remains newest incoming first. The page refreshes every minute, retaining mounted message composers and history. SMS messages retain pink cards.

Schedule Reply is a red button beside Send WhatsApp below the textbox in the contact reply composer. It directly schedules the free text from the normal reply textbox, without a separate dialog. The same draft can be sent now or scheduled for business hours. Empty drafts and Meta template previews cannot be scheduled. Confirmed scheduling clears the shared draft and displays the release time inline; an uncertain response locks the draft and immediate-send action until the same scheduling request is reconciled. Queued messages stay pending in the history with a peach/orange background. Release uses London business hours: Mon?Fri 09:00?20:00, Saturday 09:00?15:00, no Sunday. During open hours the minute queue sends as soon as possible; otherwise release waits for the next opening at 09:00. Queuing does not solve the lead. Uncertain requests retry the same message ID, and the real send attempt replaces the pending control entry in history.

## InboundContacts saved view (15 November 2026)

The initial Event completion filter and Clear select Pending. Mark event as handled removes that batch from the normal pending view. Show-all or explicitly selecting All/Done can still show it, with the handle button disabled. The current snapshot is disabled immediately after a successful save; a later incoming event re-enables handling and returns to Pending. A retry retains the original snapshot, so newer incoming messages are not acknowledged by retrying an older request. Stage, booking and ended state stay unchanged.

WhatsApp Agenti image/sticker previews now load automatically when near the visible conversation area, using the authenticated private media endpoint. Enlarging and downloading use the resulting local blob URL; changing the signed-in user, message or collapsing the row aborts pending reads and releases URLs. Non-image attachments retain explicit loading, and unavailable/view-once media retains its existing explanation and retry behavior. Verified recent Agenti image descriptors and downloads return HTTP 200 with JPEG content.

Expanding a row automatically shows the WhatsApp reply composer first, above the history header and timeline, inside the Message column. It is open by default whenever a phone is recorded, without clicking the lead name or a separate reply button. The same top placement applies in the larger lead-history view. The existing routing, template, scheduling, recipient-check and duplicate-send safeguards are retained; mounting or refreshing never sends a message, and background history refresh preserves the draft. Successful confirmed replies refresh the history and inbox through the existing callbacks.

The expanded history reads the existing authenticated contact history and displays incoming messages and outbound replies together, newest first. This includes CRM sends, chatbot sends and synchronized WhatsApp-app external sends, with existing receipt/echo deduplication, delivery status and media rendering. History has its own 25-event pagination, refresh control and 30-second refresh while expanded. No history or composer request is started for collapsed rows. The saved incoming batch remains visible while history loads or if the history read fails. Inbox selection, reply boundaries, completion actions and dark-green row classification are unchanged; older messages not synchronized from WhatsApp cannot be invented. Clicking the lead name still opens the larger history view.

The unchecked-by-default **show all conversations** checkbox immediately includes replied and handled conversations. Category and completion controls are disabled in this view; search, latest-incoming UK date and channel filters still apply. Rows are ordered by latest activity (incoming event or confirmed human reply), newest first, and the date column uses that activity time. A row is dark green when its latest event is our confirmed reply; the collapsed preview identifies that reply and its time. Unchecking restores the usual unanswered inbox and status filters. Pagination and collapsed-row controls work in either view.

InboundContacts conversations start as single-line summaries with a down-arrow beside the date. Each row shows the lead, phone, email, truncated message preview, stage and agent; expanding restores the complete existing message batch, media/SMS composers, lead actions and the lead-history toggle. Rows expand independently. Automatic/manual refresh preserves open rows; changing filters, pages or the signed-in session starts collapsed. Collapsing a row also closes its open history. Category colors, server ordering/filtering and pagination remain unchanged. Hidden message/action components mount only after expansion.

The inbox uses a background snapshot, refreshed approximately every 30-60 seconds. The visible tab requests the latest saved view every 30 seconds without overlapping loads. Refresh reads the saved view; it does not scan vendor history. Delayed source refreshes retain the last successful view and display a warning. Contact handling, completion controls, stage overrides, active Adrian bookings and confirmed local human replies are checked live. Full conversation batches, old unanswered leads, categories, search, pagination and shared actions remain available. No hosting or billing change is required by this release.

Propose an answer sits beside Send WhatsApp and Schedule Reply. It requests an OpenAI draft from the past 30 days of available WhatsApp conversation in both directions and all-time call booking history. The draft explains the client's situation and what needs to be done, grounded in the conversation. It must not propose calls or other engagement, add a sales call to action, or mention our company/services. Booking history no longer changes the proposed answer and is not sent to OpenAI. The draft fills the shared textbox and remains editable. No message is sent or scheduled until the agent explicitly chooses that action. The textbox/actions are locked while generating, and an error preserves the previous draft.

WhatsApp history shows a delivery status on every outgoing message, including explicit unconfirmed status when no receipt exists. Failed messages have a red card and display the provider error code and explanation. Sent, delivered and read remain distinct; accepted does not claim delivery.

The Propose an answer action is available in every WhatsApp reply form, including booking-based histories and contact Send & solve dialogs. Booking forms use a tenant-scoped booking-to-contact resolver; generated text stays in the current textbox and is never sent by generation.

Private pension document activities appear as dated imported notes in lead history. Approximate dates are labelled. Leads with imported private details have Show private data in their history panel; it checks Adrian's current account password and automatically hides revealed notes after five minutes or leaving the tab. No private notes are stored in browser storage. Backend contract: docs/systems/crm-private-document-notes.md in LaunchingStack.

ScheduledCall includes bookings across lead stages and confirmed Adrian calendar reservations. ToAdrian/Adrian booking rows retain all nine schedule columns and the normal call/message metrics. The Agent cell displays Call booked with Adrian in red; assignment controls and every action in the final cell are omitted. Clicking an Adrian booking phone opens the normal contact WhatsApp and call history directly in a closable dialog using the contact ID, without changing the pipeline shortcut, search, filters or page. Regular schedule rows retain their controls. Appointment-date/future and ended-lead filters remain available.


## End Lead resolutions (18 November 2026)

End Lead uses a required dropdown with the resolution labels `2ANI_PLUS_PANA_LA_PENSIE`, `A_DEMARAT_SINGUR`, `NO_QUALIFY`, `NU_MAI_RASPUNDE`, and `DO_NOT_CONTACT_AGAIN`. The initial blank choice cannot be confirmed. The selected value is sent in the existing `reason` field; retries retain the request ID and selected resolution. Historical free-text reasons remain readable. The existing closure flag, version checks, reopen action and booking/stage preservation remain unchanged. This action does not update the dialler callcode or send messages.

`NU_MAI_RASPUNDE` is the user-requested fourth CRM option. It does not create or rename the dialler's existing `NU_A_RASPUNS` code.

`DO_NOT_CONTACT_AGAIN` is also available as an End Lead reason. This adds a selectable reason under the existing closure behavior; it does not add a new communications-suppression mechanism.

## Lead row action groups (19 November 2026)

Lead Pipeline (including scheduled call rows), All Leads and InboundContacts share two action sections. Usual actions: Start Simulare, Book a Call, Add email / phone, Book a call with Adrian, Reprogrameaza and Delete book when a booking exists, Add comment, ToInvestigate, End Lead, Assign pipeline stage and Mark event as handled. Special actions: Confirm bank payment and Imputernicire. Other lead-row shortcuts are removed, including Reply on WhatsApp, Solve, New ASAP, dialler return, WhatsApp Business markers, Reopen Lead and Clear investigation flag. Existing action eligibility, confirmation forms and handled-state protection remain in place. Conversation history/composers and existing-customer controls are separate from this lead-row action menu.

End Lead now requests removal of every contact number and linked dialler client from all campaigns. The confirmation explains this effect. The response distinguishes queued removal, confirmed removal and no numbers/linked records, so the UI does not present an outbox request as completed removal. Existing stage and booking information are preserved. All shared End Lead buttons, including InboundContacts, use this same server-side operation.

The shared Add email / phone dialog includes an editable Name field prefilled from the canonical contact. Name-only edits can be saved, unchanged names are omitted from requests, and name edits wait for any required duplicate review before saving. This applies to the shared actions used before opening the pension calculator as well as CRM lead rows.

## Manual Client assignment (20 November 2026)

Assign pipeline stage includes **Client**, using the existing `clients` stage value. Selection uses the same versioned manual-stage save and can be cleared with Automatic. It changes pipeline classification only; it does not create a purchase or confirm payment. Existing client-view priorities and cohort/closure/booking rules are retained.


## Completed calls resolve previous incoming events (20 November 2026)

InboundContacts clears incoming events through a completed meaningful agent conversation, across verified full phone aliases. Newer incoming contact stays pending independently of future Next Action Dates. Show all conversations retains resolved records; call resolution uses ordinary handled green, while dark green still requires our latest confirmed message reply. No lead status, booking, next-action date or original conversation history is changed. Call evidence is refreshed with the existing saved inbox (about 30 seconds).

### Next Meetings column (20 November 2026)

Next Meetings appears before Actions in lead pipeline tables. It lists all future active manual/Calendly call bookings and confirmed Adrian calls, earliest first, with UK dates/times. It also shows any Next Action Date, including today or overdue, as a date without an invented time. Empty values show a dash. Cancelled/closed/completed/solved or past meetings are omitted. Existing visibility filters and actions are unchanged. Booking data follows the pipeline background refresh; Next Action Date and Adrian booking retain their live metadata updates.

### Next Meeting/Action date (23 November 2026)

The column uses this label in both pipeline table layouts. It lists every active future ContactTimeUtc on the contact?s lead records: manual/Calendly bookings as Booked call and other scheduled follow-up/contact dates as Next contact, plus confirmed Adrian calls. Meetings are ordered earliest first and use UK dates/times. Next Action Date is shown separately, including today and overdue dates. Cancelled, closed, solved, completed and past meetings are excluded. This display change does not alter filters, priorities, bookings or outbound automations.


## Call listening labels

The independent **To be listened** category follows ToInvestigate. Mark individual
Mediatel calls from lead history; labels leave the operational stage unchanged.
The list includes flagged leads across all stages and ages, grouped by lead, with
call time, agent, callcode, marking actor/time, transcript and authenticated audio
playback. All authorised CRM users can mark, clear and listen. Transcription runs
automatically within the existing spending limit and reuses completed transcripts.
Missing recordings show a pending/unavailable state. Audio is fetched only after
pressing Listen and browser blob URLs are revoked on navigation.

## VIP (9 December 2026)

VIP appears immediately after To be listened and is available in every shared Assign pipeline stage control. It uses the existing manual assignment API and clears with Automatic. VIP shares AgreedToBuy priority/handled-event display and preserves cohort, closure, booking precedence and future-date rules.

VIP opens with Show Leads Scheduled in the future and Show ended leads selected, including when restoring the VIP tab. Users can uncheck either while viewing VIP. Switching away restores the previous non-VIP checkbox choices.
