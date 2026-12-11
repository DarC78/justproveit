import type {GatewayMedia,GatewayReaction} from '@/components/GatewayMessageMedia';
import { API_BASE_URL, fetchJson } from "@/lib/auth";
import {readPhoneHistoryCached,warmPhoneHistories} from './phoneHistoryCache';

const BASE_PATH = "/justproveit/admin/crm";
export type NewClientCall={callId:string;agentId:number;agent:string;atUtc:string;talkSeconds:number;callCode:number;callCodeLabel:string|null};
export type NewClientPayment={id:string;atUtc:string;amountMinor:number|null;currency:string|null;kind:string;reference:string|null;service:string|null};
export type NewClientSale={id:string;contactId:string|null;name:string|null;email:string|null;phone:string|null;leadAtUtc:string|null;clientAtUtc:string;conversion:NewClientPayment;payments:NewClientPayment[];windowStartUtc:string;windowEndUtc:string;identityWarning:string|null;callStatus:'available'|'unavailable'|'unmatched';totalTalkSeconds:number|null;agents:{id:number;name:string;talkSeconds:number;callCount:number}[];calls:NewClientCall[]};
export type NewClientsSalesResponse={clients:NewClientSale[];total:number;limit:number;offset:number;window:string;asOfUtc:string;callSource:string};
export function listNewClientsSales(token:string,filters:Record<string,string>){
 const query=new URLSearchParams(Object.entries(filters).filter(([,v])=>v!==''));
 return fetchCanonicalCrmReadJson<NewClientsSalesResponse>(`${BASE_PATH}/sales/new-clients?${query}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
}
const CANONICAL_READ_API_BASE_URL =
  process.env.NEXT_PUBLIC_JPI_CRM_READ_API_BASE_URL ??
  process.env.VITE_JPI_CRM_READ_API_BASE_URL ??
  "https://agents.launchingstack.com/api";
const ASAP_LEAD_API_URL = `${CANONICAL_READ_API_BASE_URL.replace(/\/+$/, "")}/justproveit/leads/asap`;

export function getPensionProfiles(token:string,filters:Record<string,string>={}) {
 const query=new URLSearchParams(Object.entries(filters).filter(([,value])=>value!==''));
 return fetchCanonicalCrmReadJson<import('./pensionProfiles').PensionProfilesResult>(`${BASE_PATH}/pension-profiles?${query}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
}
export function getPensionProfileHistory(token:string,id:string) {
 return fetchCanonicalCrmReadJson<import('./pensionProfiles').PensionHistory>(`${BASE_PATH}/pension-profiles/${encodeURIComponent(id)}/history`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
}

function resolveUrl(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export type CrmLead = {
  id?: string | null;
  wixId?: string | null;
  _id?: string | null;
  contactId?: string | null;
  canonicalContactId?: string | null;
  leadDate?: string | null;
  fullName?: string | null;
  phoneNumber?: string | null;
  normalizedPhone?: string | null;
  leadid?: string | null;
  email?: string | null;
  secondaryemail?: string | null;
  isCustomer?: string | null;
  statusOriginal?: string | null;
  observation?: string | null;
  dataUrmatorContact?: string | null;
  financeCompany?: string | null;
  year?: string | null;
  nrInmatriculare?: string | null;
  language?: string | null;
  initialAgent?: string | null;
  lastAgent?: string | null;
  emailLeads?: string | null;
  emailAsap?: string | null;
  addToDialler?: number | null;
  createdAtUtc?: string | null;
  updatedAtUtc?: string | null;
  canonical?: {
    contactId?: string | null;
    emailCount?: number;
    phoneCount?: number;
    intentCount?: number;
    legacyLeadCount?: number;
  };
  phones?: CrmContactPhone[];
};

export type CrmContactPhone = {
  id?: string | null;
  contactId?: string | null;
  phone?: string | null;
  normalizedPhone?: string | null;
  phoneLast6?: string | null;
  isPrimary?: boolean;
  source?: string | null;
  legacyCrmLeadId?: string | null;
  createdAtUtc?: string | null;
  updatedAtUtc?: string | null;
};

export type CrmActivity = {
  timestamp?: string | null;
  occurredAtUtc?: string | null;
  createdAtUtc?: string | null;
  updatedAtUtc?: string | null;
  eventId?: string | number | null;
  action?: string | null;
  state?: string | null;
  agent?: string | null;
  agentId?: string | number | null;
  agentName?: string | null;
  direction?: string | null;
  type?: string | null;
  eventType?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  normalizedPhone?: string | null;
  message?: string | null;
  body?: string | null;
  smsBody?: string | null;
  text?: string | null;
  content?: string | null;
  param1?: string | null;
  param2?: string | null;
  param3?: string | null;
  param4?: string | null;
  param5?: string | null;
};

export type CrmMissedCall = {
  phone?: string | null;
  phoneNumber?: string | null;
  phonenumber?: string | null;
  lastMissed?: string | null;
  lastmissed?: string | null;
  lastConnected?: string | null;
  lastconnected?: string | null;
  lastConnectedCampaign?: string | null;
  lastconnectedcampaign?: string | null;
};

export type CrmInboundSmsStatus = "answered" | "to_be_answered" | "past_due" | string;

export type CrmInboundSms = {
  id?: string | number | null;
  inboundSmsId?: string | number | null;
  smsId?: string | number | null;
  receivedAtUtc?: string | null;
  receivedAt?: string | null;
  createdAtUtc?: string | null;
  lastMessageAtUtc?: string | null;
  lastSmsAtUtc?: string | null;
  direction?: string | null;
  lastDirection?: string | null;
  fromPhone?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  normalizedPhone?: string | null;
  message?: string | null;
  body?: string | null;
  smsBody?: string | null;
  status?: CrmInboundSmsStatus | null;
  answered?: boolean | number | string | null;
  answeredAtUtc?: string | null;
  lastReplyAtUtc?: string | null;
  replyAgent?: string | null;
  contactId?: string | null;
  leadId?: string | null;
  leadName?: string | null;
  fullName?: string | null;
  source?: string | null;
  providerMessageId?: string | null;
  messageCount?: number | null;
  inboundCount?: number | null;
  outboundCount?: number | null;
};

export type CrmSale = {
  id?: string | null;
  wixId?: string | null;
  _id?: string | null;
  contactId?: string | null;
  canonicalContactId?: string | null;
  wixCreatedDateUtc?: string | null;
  createdAtUtc?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  normalizedPhone?: string | null;
  amountTotal?: number | null;
  amountTotalMajor?: number | null;
  serviceKey?: string | null;
  sourceSystem?: string | null;
  sourceRecordId?: string | null;
  storeowner?: string | null;
  dialerowner?: string | null;
  dialerlast?: string | null;
  dialerownerCallDateUtc?: string | null;
  dialerOwnerCallDateUtc?: string | null;
  dialerownerCallDate?: string | null;
  dialerOwnerCallDate?: string | null;
  dialerownerCallTimeUtc?: string | null;
  dialerOwnerCallTimeUtc?: string | null;
  dialerownerAtUtc?: string | null;
  dialerOwnerAtUtc?: string | null;
  dialerFirstCallDateUtc?: string | null;
  dialerfirstCallDateUtc?: string | null;
  dialerFirstCallDate?: string | null;
  dialerfirstCallDate?: string | null;
  dialerFirstCallTimeUtc?: string | null;
  dialerfirstCallTimeUtc?: string | null;
  dialerFirstCallAtUtc?: string | null;
  dialerfirstCallAtUtc?: string | null;
  dialerFirstAtUtc?: string | null;
  dialerfirstAtUtc?: string | null;
  firstDialerCallAtUtc?: string | null;
  firstDialerCallDateUtc?: string | null;
  firstDialerCallDate?: string | null;
  firstDiallerCallAtUtc?: string | null;
  firstDiallerCallDateUtc?: string | null;
  firstCallAtUtc?: string | null;
  firstCallDateUtc?: string | null;
  dialerFirstDate?: string | null;
  dialerlastCallDateUtc?: string | null;
  dialerLastCallDateUtc?: string | null;
  dialerlastCallDate?: string | null;
  dialerLastCallDate?: string | null;
  dialerlastCallTimeUtc?: string | null;
  dialerLastCallTimeUtc?: string | null;
  dialerlastAtUtc?: string | null;
  dialerLastAtUtc?: string | null;
  dialerlastCallAtUtc?: string | null;
  dialerLastCallAtUtc?: string | null;
  lastDialerCallAtUtc?: string | null;
  lastDialerCallDateUtc?: string | null;
  lastDialerCallDate?: string | null;
  lastDiallerCallAtUtc?: string | null;
  lastDiallerCallDateUtc?: string | null;
  lastCallAtUtc?: string | null;
  lastCallDateUtc?: string | null;
  dialerLastDate?: string | null;
};

export type CrmSaleHistoryEvent = {
  eventId?: string | number | null;
  eventType?: "lead_created" | "lead_intent" | "contact_service" | "sale" | "dialler_call" | string | null;
  occurredAtUtc?: string | null;
  title?: string | null;
  description?: string | null;
  metadata?: {
    serviceKey?: string | null;
    serviceDisplayName?: string | null;
    amountTotalMajor?: number | null;
    agentId?: number | string | null;
    agentName?: string | null;
    callTraceId?: number | string | null;
    callCode?: number | string | null;
    callCodeDetails?: string | null;
    campaignName?: string | null;
    sourceSystem?: string | null;
    sourceRecordId?: string | null;
  } | null;
};

export type CrmSaleHistoryResponse = {
  sale?: CrmSale | null;
  contact?: {
    id?: string | null;
    displayName?: string | null;
    status?: string | null;
    source?: string | null;
    sourceSummary?: string | null;
    email?: string | null;
    phone?: string | null;
    normalizedPhone?: string | null;
    createdAtUtc?: string | null;
    updatedAtUtc?: string | null;
  } | null;
  events?: CrmSaleHistoryEvent[];
  total?: number;
  limit?: number;
};

export type CrmLeadIntentServiceOption = {
  serviceKey: string;
  displayName?: string | null;
};

export type CrmLeadIntentRow = {
  interestId?: string | null;
  leadId?: string | null;
  contactId?: string | null;
  canonicalContactId?: string | null;
  serviceId?: string | null;
  serviceKey?: string | null;
  serviceDisplayName?: string | null;
  interestType?: string | null;
  source?: string | null;
  campaignName?: string | null;
  adGroupName?: string | null;
  adName?: string | null;
  language?: string | null;
  contactTimeUtc?: string | null;
  intentStatus?: string | null;
  addToDialler?: number | null;
  notes?: string | null;
  lastCallAgentId?: number | null;
  lastCallAgentName?: string | null;
  lastCallTraceId?: number | null;
  lastCallTimeUtc?: string | null;
  lastCallCode?: number | null;
  lastCallCodeDetails?: string | null;
  totalPreviousCalls?: number | string | null;
  totalPreviousTalkedCalls?: number | string | null;
  totalPreviousConnectedCalls?: number | string | null;
  postIntentLastCallAgentId?: number | null;
  postIntentLastCallAgentName?: string | null;
  postIntentLastCallTraceId?: number | null;
  postIntentLastCallTimeUtc?: string | null;
  postIntentLastCallCode?: number | string | null;
  postIntentLastCallCodeDetails?: string | null;
  postIntentLastCallCodeName?: string | null;
  postIntentLastCallCodeDescription?: string | null;
  lastPostIntentCallAgentId?: number | null;
  lastPostIntentCallAgentName?: string | null;
  lastPostIntentCallTimeUtc?: string | null;
  lastPostIntentCallCode?: number | string | null;
  lastPostIntentCallCodeDetails?: string | null;
  lastPostIntentCallCodeName?: string | null;
  lastPostIntentCallCodeDescription?: string | null;
  createdAtUtc?: string | null;
  closedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  reservedByAgent?: string | null;
  reservedAtUtc?: string | null;
  reservationExpiresAtUtc?: string | null;
  lead?: CrmLead | null;
};

export type LeadAssignment={agent:string;assignedAtUtc:string;assignedBy:string|null};
export type CalledAgent={agentId:number;agent:string;firstCallAtUtc:string|null;lastCallAtUtc:string|null;callCount:number};
export type ScheduledCallRow = {
  adrianReadOnly?:boolean;
  callbackPriority?: number;
  assignment?:LeadAssignment|null;
  calledAgents?:CalledAgent[];
  intentId: string;
  contactId: string;
  name: string;
  phone: string | null;
  intentType: string;
  serviceName: string | null;
  leadCreatedAtUtc: string | null;
  bookedAtUtc: string;
  appointmentAtUtc: string;
  bookingEmailSent: boolean | null;
  bookingWhatsAppSent: boolean | null;
  reminderEmailSent: boolean | null;
  reminderWhatsAppSent: boolean | null;
  manualCallsToday: number | null;
  callsSinceAppointmentDay: number | null;
  whatsAppClientMessages: number | null;
  whatsAppTeamMessages: number | null;
  callCodesSinceAppointmentDay: Array<{ callCode: number | null; description: string | null; count: number }>;
  agentConversationsToday: number | null;
  onDialler: boolean | null;
  solvedOnWhatsApp?: boolean | null;
  solvedOnWhatsAppAtUtc?: string | null;
  solvedOnWhatsAppBy?: string | null;
  onWhatsAppBusiness: boolean;
  whatsAppBusinessAtUtc: string | null;
  whatsAppBusinessBy: string | null;
  meaningfulCallsSinceAppointment: number | null;
  lastMediatelWhatsAppFromClient: boolean | null;
  lastMediatelWhatsAppAtUtc: string | null;
  firstClientWhatsAppAtUtc: string | null;
  validCallAfterFirstClientWhatsApp: boolean | null;
  validCallAfterFirstClientWhatsAppAtUtc: string | null;
  attentionReasons?: string[];
};

export type ScheduledCallsResponse = {
  date: string;
  timeZone: string;
  rows: ScheduledCallRow[];
  warnings?: string[];
};

export type AttentionCallsResponse = ScheduledCallsResponse & {lookbackDays: number; periodStart: string; asOfUtc: string};

export function markBookingWhatsAppBusiness(token: string, booking: ScheduledCallRow) {
  return fetchCanonicalCrmReadJson<{success: boolean; intentId: string; onWhatsAppBusiness: boolean; whatsAppBusinessAtUtc: string; whatsAppBusinessBy: string}>(
    `${BASE_PATH}/scheduled-calls/${encodeURIComponent(booking.intentId)}/whatsapp-business`, {
      method: "POST", headers: {...authHeaders(token), "Content-Type": "application/json"},
      body: JSON.stringify({expectedAppointmentAtUtc: booking.appointmentAtUtc}),
    });
}

export function markBookingSolvedOnWhatsApp(token: string, booking: ScheduledCallRow) {
  return fetchCanonicalCrmReadJson<{success: boolean; intentId: string; solvedOnWhatsApp: boolean}>(
    `${BASE_PATH}/scheduled-calls/${encodeURIComponent(booking.intentId)}/solved-on-whatsapp`, {
      method: "POST", headers: {...authHeaders(token), "Content-Type": "application/json"},
      body: JSON.stringify({expectedAppointmentAtUtc: booking.appointmentAtUtc}),
    });
}

export type ScheduledWhatsAppConversation = {
  intentId: string;
  date: string;
  timeZone: string;
  clientMessages: number | null;
  teamMessages: number | null;
  messages: Array<{ id: string; direction: "inbound" | "outbound"; atUtc: string; author: string; text: string; type: string }>;
};

export type CallTranscription = {
  recordingId: number; status: string; summary: string | null; transcript: string | null;
  errorCode?: string | null; updatedAtUtc?: string | null;
};
export type CrmEmailDelivery = {provider:"resend";providerMessageId:string;status:string;events:{id:string;eventType:string;atUtc:string;detail?:string}[]};
export type CrmEmailEvent = {kind:"email";id:string;atUtc:string|null;direction:"inbound"|"outbound";subject:string;from:string;mailbox:string;to?:string[];delivery?:CrmEmailDelivery};
export type CrmEmailBody = {subject:string;from:string;to:string[];text:string;html:string};
export type CrmStripeEvent = {kind:"stripe";id:string;atUtc:string;source:"proveit"|"justproveit";label:string;eventType:string;amount:number|null;currency:string|null;status:string|null;reference:string};
export type SmsHistoryEvent={kind:"sms";id:string;atUtc:string|null;direction:"inbound"|"outbound";phone:string;author:string;text:string;source:"SMS";status:string;providerMessageId:string|null;errorMessage?:string|null};
export type DocumentNoteEvent={kind:"note";id:string;atUtc:string;text:string;approximate:boolean;dateBasis:string;source:string};
export type CrmRoyalMailEvent = {kind:"royal_mail";id:string;atUtc:string;trackingNumber:string;trackingUrl:string;evidence:"postage_purchased"|"delivery_confirmed";deliveryStatus?:string;lastTrackingCheckAtUtc?:string|null;trackingConnectionState?:"awaiting_connection"|"connected"|"paused"};
export type CrmEmailHistoryEvent = CrmEmailEvent | CrmRoyalMailEvent;
export type PhoneHistoryEvent = CrmRoyalMailEvent | DocumentNoteEvent | ManualPaymentEvent | CrmStripeEvent | CrmEmailEvent | SmsHistoryEvent | {
  kind: "whatsapp"; id: string; atUtc: string | null; direction: "inbound" | "outbound";
  scheduledReplyId?:string;scheduledReplyContactId?:string;canCancelScheduledReply?:boolean;cancelledAtUtc?:string|null;cancelledBy?:string|null;
  replyPicture?:{messageId:string;mimeType:string;name:string};gatewayMedia?:GatewayMedia;reaction?:GatewayReaction;attachment?:{mediaId:string;mimeType:string;name:string;kind:string}|null;image?: {mediaId:string;mimeType:string;name:string}|null; author: string; text: string; messageType: string; status: string; scheduledAtUtc?:string; source?: string; channel?:'mediatel'|'agents'; providerMessageId?: string; accountId?: string; errorCode?: string | null; errorMessage?: string | null;
} | {
  kind: "call"; id: string; atUtc: string | null; endedAtUtc: string | null;
  agentId: number | null; agent: string; callCode: number | null; resolution: string;
  callType: string; queueId: number | null; durationSeconds: number | null; talkSeconds: number | null;
  source?:string;direction?:'inbound'|'outbound'|'unknown';observedStatus?:string;phone?:string|null;coverage?:string;matchState?:string;
  transcriptions?: CallTranscription[];
};
export type ScheduledPhoneHistory = {
  intentId: string; phone: string; timeZone: string; whatsAppMessages: number; calls: number; events: PhoneHistoryEvent[];
  page?:number;pageSize?:number;hasMore?:boolean;warnings?:string[];smsMessages?:number;linkedPhones?:string[];hasPrivateData?:boolean;
};

export function getScheduledPhoneHistory(token: string, intentId: string, signal?: AbortSignal,fresh=false,page=0) {
  if(signal?.aborted)return Promise.reject(new DOMException('Aborted','AbortError'));
  return readPhoneHistoryCached(token,`booking:${intentId}:page:${page}`,()=>fetchCanonicalCrmReadJson<ScheduledPhoneHistory>(`${BASE_PATH}/scheduled-calls/${encodeURIComponent(intentId)}/history?page=${page}`, {
    headers: authHeaders(token),cache:'no-store',
  }),fresh);
}

export type BookingActionResult = {
  success: boolean; action: "reschedule" | "cancel" | "dialler"; intentId: string; appointmentAtUtc: string;
  cancelledEmails: number; cancelledWhatsApp: number; emailQueued: boolean; replayed?: boolean;
  whatsAppQueued: boolean; emailSkipReason?: string | null; whatsAppSkipReason?: string | null;
  dialler?: { success: boolean; queued?: boolean; commandId?: string | null } | null;
};

export function changeScheduledBooking(token: string, booking: ScheduledCallRow, action: "reschedule" | "cancel" | "dialler", payload: {
  requestId: string; appointmentDate?: string; appointmentTime?: string; confirmEarlyAppointment?: boolean;
}) {
  return fetchCanonicalCrmReadJson<BookingActionResult>(`${BASE_PATH}/scheduled-calls/${encodeURIComponent(booking.intentId)}${action === "reschedule" ? "/reschedule" : action === "dialler" ? "/dialler" : ""}`, {
    method: action === "cancel" ? "DELETE" : "POST",
    headers: { ...authHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, expectedAppointmentAtUtc: booking.appointmentAtUtc }),
  });
}

export type CrmPredictiveCampaignSummary = {
  queueId?: number | null;
  campaignName?: string | null;
  predictiveTrialLimit?: number;
  totalLeads?: number;
  finishedLeads?: number;
  finishedLeadsToAg?: number;
  finishedToAg?: number;
  leadsToAg?: number;
  finishedNotAg?: number;
  noAgLeads?: number;
  toBeDialled?: number;
  toBeDialledLastCallCode5?: number;
  toBeDialledZeroTrials?: number;
  toBeDialledOneToThreeTrials?: number;
  toBeDialledFourToFiveTrials?: number;
  toBeDialledFivePlusTrials?: number;
  notDialled?: number;
  dialled?: number;
  completed?: number;
  completedLeads?: number;
  completedLeadCount?: number;
  completedCount?: number;
  completedNoAgent?: number;
  completedNoAgentCount?: number;
  completedWithoutAgent?: number;
  completedNotConnected?: number;
  completedTalkedToAgent?: number;
  completedTalkedToAgentCount?: number;
  completedWithAgent?: number;
  completedToAgent?: number;
  available?: number;
  availableLeads?: number;
  availableLeadCount?: number;
  availableCount?: number;
  dialledButNoAgent?: number;
  dialledToAgent?: number;
  dialledZeroTimes?: number;
  dialledOneTime?: number;
  dialledTwoTimes?: number;
  dialledThreeTimes?: number;
  dialledFourTimes?: number;
  dialledFiveTimes?: number;
  dialledSixTimes?: number;
  dialledSevenTimes?: number;
  dialledEightTimes?: number;
  dialledNineTimes?: number;
  dialledTenPlusTimes?: number;
  calledToday?: number;
  connectedToday?: number;
  calledYesterday?: number;
  connectedYesterday?: number;
  topDiallerResults?: Array<{
    diallerResult?: number | null;
    label?: string | null;
    count?: number;
  }>;
  topCallCodes?: Array<{
    callCode?: number | null;
    label?: string | null;
    count?: number;
    yesterdayCount?: number;
  }>;
};

export type CrmHighLevelFunnelRow = {
  leadSource?: string | null;
  source?: string | null;
  numberOfLeads?: number | null;
  leadCount?: number | null;
  calendlyBooked?: boolean | string | number | null;
  talkToAnAgent?: number | null;
  talkedToAgent?: number | null;
  sales?: number | null;
  revenue?: number | null;
};

export type CrmHighLevelFunnelResponse = {
  rows?: CrmHighLevelFunnelRow[];
  items?: CrmHighLevelFunnelRow[];
  total?: number;
  filters?: Record<string, string | number | null>;
  options?: {
    agents?: Array<{ agentId: number; agentName?: string | null }>;
  };
};

export type CrmAgentReportPauseBreakdownRow = {
  day?: string | null;
  date?: string | null;
  reportDate?: string | null;
  agentId?: string | number | null;
  agentName?: string | null;
  pauseType?: string | null;
  type?: string | null;
  label?: string | null;
  pauseSeconds?: number | string | null;
  pauseMinutes?: number | string | null;
  windowPauseSeconds?: number | string | null;
  windowPauseMinutes?: number | string | null;
  pauseWindowSeconds?: number | string | null;
  pauseWindowMinutes?: number | string | null;
  pause1822Seconds?: number | string | null;
  pause1822Minutes?: number | string | null;
  pause18To22Seconds?: number | string | null;
  pause18To22Minutes?: number | string | null;
  eveningPauseSeconds?: number | string | null;
  eveningPauseMinutes?: number | string | null;
  seconds?: number | string | null;
  durationSeconds?: number | string | null;
  minutes?: number | string | null;
  durationMinutes?: number | string | null;
  duration?: number | string | null;
};

export type CrmAgentReportRow = {
  crmLinked?:boolean;crmMetricsAvailable?:boolean;activeCrmSeconds?:number|null;simulationsDone?:number|null;casesOpened?:number|null;casesUpdated?:number|null;
  day?: string | null;
  date?: string | null;
  reportDate?: string | null;
  agentId?: string | number | null;
  agentName?: string | null;
  loggedSeconds?: number | string | null;
  loggedMinutes?: number | string | null;
  loggedTimeSeconds?: number | string | null;
  loggedTimeMinutes?: number | string | null;
  totalLoggedSeconds?: number | string | null;
  totalLoggedMinutes?: number | string | null;
  pauseSeconds?: number | string | null;
  pauseMinutes?: number | string | null;
  pauseTimeSeconds?: number | string | null;
  pauseTimeMinutes?: number | string | null;
  totalPauseSeconds?: number | string | null;
  totalPauseMinutes?: number | string | null;
  talkedSeconds?: number | string | null;
  talkedMinutes?: number | string | null;
  talkedTimeSeconds?: number | string | null;
  talkedTimeMinutes?: number | string | null;
  totalTalkedSeconds?: number | string | null;
  totalTalkedMinutes?: number | string | null;
  clericalSeconds?: number | string | null;
  clericalMinutes?: number | string | null;
  clericalTimeSeconds?: number | string | null;
  clericalTimeMinutes?: number | string | null;
  totalClericalSeconds?: number | string | null;
  totalClericalMinutes?: number | string | null;
  windowLoggedSeconds?: number | string | null;
  windowLoggedMinutes?: number | string | null;
  eveningLoggedSeconds?: number | string | null;
  eveningLoggedMinutes?: number | string | null;
  eveningLoggedTimeSeconds?: number | string | null;
  eveningLoggedTimeMinutes?: number | string | null;
  logged1822Seconds?: number | string | null;
  logged1822Minutes?: number | string | null;
  logged18To22Seconds?: number | string | null;
  logged18To22Minutes?: number | string | null;
  windowPauseSeconds?: number | string | null;
  windowPauseMinutes?: number | string | null;
  pauseEveningSeconds?: number | string | null;
  pauseEveningMinutes?: number | string | null;
  eveningPauseSeconds?: number | string | null;
  eveningPauseMinutes?: number | string | null;
  eveningPauseTimeSeconds?: number | string | null;
  eveningPauseTimeMinutes?: number | string | null;
  pause1822Seconds?: number | string | null;
  pause1822Minutes?: number | string | null;
  pause18To22Seconds?: number | string | null;
  pause18To22Minutes?: number | string | null;
  windowTalkedSeconds?: number | string | null;
  windowTalkedMinutes?: number | string | null;
  eveningTalkedSeconds?: number | string | null;
  eveningTalkedMinutes?: number | string | null;
  eveningTalkedTimeSeconds?: number | string | null;
  eveningTalkedTimeMinutes?: number | string | null;
  talked1822Seconds?: number | string | null;
  talked1822Minutes?: number | string | null;
  talked18To22Seconds?: number | string | null;
  talked18To22Minutes?: number | string | null;
  windowClericalSeconds?: number | string | null;
  windowClericalMinutes?: number | string | null;
  eveningClericalSeconds?: number | string | null;
  eveningClericalMinutes?: number | string | null;
  eveningClericalTimeSeconds?: number | string | null;
  eveningClericalTimeMinutes?: number | string | null;
  clerical1822Seconds?: number | string | null;
  clerical1822Minutes?: number | string | null;
  clerical18To22Seconds?: number | string | null;
  clerical18To22Minutes?: number | string | null;
  pauseBreakdown?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
  pausesByType?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
  pauseTypes?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
  eveningPauseBreakdown?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
  eveningPausesByType?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
  pauseBreakdown1822?: CrmAgentReportPauseBreakdownRow[] | Record<string, number | string | null> | null;
};

export type CrmAgentReportPaymentSummaryWeek = {
  label?: string | null;
  weekLabel?: string | null;
  start?: string | null;
  end?: string | null;
  weekStart?: string | null;
  weekEnd?: string | null;
  approvedPauseHours?: number | string | null;
  approvedPauseSeconds?: number | string | null;
  windowPauseSeconds?: number | string | null;
  pauseAdjustmentSeconds?: number | string | null;
};

export type CrmAgentReportPaymentSummary = {
  loggedIntervalSeconds?: number | string | null;
  loggedIntervalMinutes?: number | string | null;
  talkedOutsideIntervalSeconds?: number | string | null;
  talkedOutsideIntervalMinutes?: number | string | null;
  clericalOutsideIntervalSeconds?: number | string | null;
  clericalOutsideIntervalMinutes?: number | string | null;
  pauseAdjustmentSeconds?: number | string | null;
  pauseAdjustmentMinutes?: number | string | null;
  payableSeconds?: number | string | null;
  payableMinutes?: number | string | null;
  amountEur?: number | string | null;
  hourlyRateEur?: number | string | null;
  weeks?: CrmAgentReportPaymentSummaryWeek[];
};

export type CrmAgentReportAgentOption = {
  agentId: number | string;
  agentName?: string | null;
  paymentSummary?: CrmAgentReportPaymentSummary | null;
  payment?: CrmAgentReportPaymentSummary | null;
};

export type AgentActivityHistogram={date:string;fromDate?:string;toDate?:string;layout?:'timeline';timeZone:string;intervalMinutes:number;total:number;bins:Array<{date?:string;startUtc?:string;time:string;count:number;loggedMinutes?:number;loggedAgentCount?:number;talkedMinutes?:number;clericalMinutes?:number;pauseMinutes?:number}>};
export type AgentCrmProductivity={activityHistogram?:AgentActivityHistogram;unavailable?:boolean;totals:{activeCrmSeconds:number|null;simulationsDone:number|null;casesOpened:number|null;casesUpdated:number|null}|null;mappedAgentIds?:number[];warnings:string[];coverageFromUtc?:string};
export type AgentOutcomeMetrics={totals:{callsPlaced:number|null;validCalls:number|null;salesIntentions:number|null;sales:number|null};salesByAgent?:Array<{agentId:number;sales:number}>;warnings:string[];attributionWindowDays?:number;timeZone?:string};
export type CrmAgentReportResponse = {
  outcomeMetrics?:AgentOutcomeMetrics;
  crmProductivity?:AgentCrmProductivity;
  rows?: CrmAgentReportRow[];
  daily?: CrmAgentReportRow[];
  items?: CrmAgentReportRow[];
  pauseRows?: CrmAgentReportPauseBreakdownRow[];
  pauses?: CrmAgentReportPauseBreakdownRow[];
  totals?: CrmAgentReportRow | null;
  total?: number;
  agents?: CrmAgentReportAgentOption[];
  paymentSummary?: CrmAgentReportPaymentSummary | null;
  payment?: CrmAgentReportPaymentSummary | null;
  filters?: Record<string, string | number | null>;
  options?: {
    agents?: CrmAgentReportAgentOption[];
    pauseTypes?: string[];
  };
};

export type CrmLeadListResponse = {
  leads: CrmLead[];
  total: number;
  limit: number;
  offset: number;
};

export type CrmSalesResponse = {
  sales: CrmSale[];
  total: number;
  limit: number;
  offset: number;
};

export type CrmLeadIntentResponse = {
  rows?: CrmLeadIntentRow[];
  items?: CrmLeadIntentRow[];
  total: number;
  leadSummary?: {
    totalLeads?: number;
    asap?: number;
    calendly?: number;
    manualBook?: number;
    carFinance?: number;
    internationalPensions?: number;
  };
  limit: number;
  offset: number;
  filters?: Record<string, string | number | null>;
  options?: {
    intents?: string[];
    services?: CrmLeadIntentServiceOption[];
    languages?: string[];
    agents?: Array<{ agentId: number; agentName?: string | null }>;
  };
  predictiveCampaignSummary?: CrmPredictiveCampaignSummary[];
};

export type CrmInboundSmsResponse = {
  items?: CrmInboundSms[];
  rows?: CrmInboundSms[];
  messages?: CrmInboundSms[];
  total?: number;
  limit?: number;
  offset?: number;
  filters?: Record<string, string | number | null>;
};

export type CrmQuickReportResult = {
  code?: string | null;
  title?: string | null;
  flag?: string | null;
  output?: string | null;
  rawAnswer?: Record<string, unknown> | null;
};

export type CrmQuickReportDetails = {
  reportId?: string | null;
  id?: string | null;
  leadId?: string | null;
  contactId?: string | null;
  canonicalContactId?: string | null;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  normalizedPhone?: string | null;
  source?: string | null;
  createdAtUtc?: string | null;
  submittedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  faza0Answers?: Record<string, unknown> | null;
  answers?: Record<string, unknown> | null;
  faza0Results?: CrmQuickReportResult[] | null;
  results?: CrmQuickReportResult[] | null;
  internalAnswers?: Record<string, unknown> | null;
  internal?: {
    answers?: Record<string, unknown> | null;
    createdAtUtc?: string | null;
    updatedAtUtc?: string | null;
  } | null;
};

export type CrmQuickReportDetailsResponse = {
  success?: boolean;
  report?: CrmQuickReportDetails | null;
  quickReport?: CrmQuickReportDetails | null;
  item?: CrmQuickReportDetails | null;
  latest?: CrmQuickReportDetails | null;
  reports?: CrmQuickReportDetails[] | null;
  items?: CrmQuickReportDetails[] | null;
  message?: string | null;
  error?: string | { code?: string; message?: string } | null;
};

export type CrmLeadUpdatePayload = {
  observation?: string;
  newObservation?: string;
  financeCompany?: string;
  statusOriginal?: string;
  language?: string;
  year?: string;
  nrInmatriculare?: string;
  dataUrmatorContact?: string | null;
  email?: string;
  sentEmailDesc?: string;
  agent?: string;
  leadId?: string;
  contactId?: string;
  canonicalContactId?: string;
  intentId?: string;
  interestId?: string;
  leadIntentId?: string;
  interestType?: string;
};

export type CrmEmailSequencePayload = {
  sequence: string;
  cmcDomain?: string;
  cmcName?: string;
  intentId?: string;
  serviceKey?: string;
  agent?: string;
};

export type CrmLeadIntentReservationPayload = {
  agent?: string;
  reservationTtlMinutes?: number;
  reason?: string;
};

export type CrmLeadIntentReservationResponse = {
  success?: boolean;
  reservation?: {
    interestId?: string | null;
    reservedByAgent?: string | null;
    reservedAtUtc?: string | null;
    reservationExpiresAtUtc?: string | null;
  } | null;
  intent?: CrmLeadIntentRow | null;
  message?: string | null;
};

export type CreateCrmAsapIntentPayload = {
  leadId?: string;
  contactId?: string;
  email?: string;
  phone?: string;
  interestType: "ASAP";
  serviceKey: string;
  source?: string;
  agent?: string;
};

export type CreateCrmAsapIntentResponse = {
  success?: boolean;
  message?: string | null;
  intent?: CrmLeadIntentRow | null;
  leadIntent?: CrmLeadIntentRow | null;
  lead?: CrmLead | null;
};

export type ManualCrmLeadPayload = {
  fullName: string;
  email: string;
  phoneNumber: string;
  language: string;
  service: "simulator pensie" | "GasirePensiePrivata" | "FreeMoneyCheck" | "other";
  interestType?: "ASAP" | "MANUAL_BOOK";
  appointmentDate?: string;
  appointmentTime?: string;
  appointmentTimeZone?: string;
  appointmentLocalDateTime?: string;
  confirmEarlyAppointment?: boolean;
  sendSms?: boolean;
  agent?: string;
};

export type ManualCrmLeadCreateResponse = {
  success?: boolean;
  lead?: CrmLead | null;
  accepted?: boolean;
  queued?: boolean;
  jobId?: string | null;
  requestId?: string | null;
  operationId?: string | null;
  statusUrl?: string | null;
  message?: string | null;
};

export type ManualCrmEmailPayload = {
  email: string;
  firstName?: string;
  lastName?: string;
  emailtemplate: string;
  templateKey?: string;
  campaign?: string;
  leadid?: string;
  param1?: string;
  param2?: string;
  param3?: string;
  param4?: string;
  param5?: string;
  pageUrl?: string;
  agent?: string;
};

export type ManualCrmSmsPayload = {
  phone: string;
  message: string;
  agent?: string;
};

export type PublicManualCrmSmsPayload = {
  phone: string;
  template: string;
  templateKey?: string;
  pageUrl?: string;
  message?: string;
  agent?: string;
};

export type CloseCrmInboundSmsCasePayload = {
  inboundSmsId?: string | number | null;
  smsId?: string | number | null;
  phone?: string | null;
  status?: "answered";
  agent?: string;
};

export type StopCrmLeadDiallerPayload = {
  phone?: string;
  intentId?: string;
  queueId?: number;
  clientId?: number;
  reason?: string;
  agent?: string;
};

export type StopCrmLeadDiallerResponse = {
  success?: boolean;
  message?: string | null;
  stopped?: number | null;
  removed?: number | null;
  updated?: number | null;
  affectedRows?: number | null;
  matched?: number | null;
  intent?: CrmLeadIntentRow | null;
  leadIntent?: CrmLeadIntentRow | null;
};

export type CrmDiallerConnectionStatus = "all" | "to_be_dialled" | "dialled" | "connected" | "not_connected";

export type CrmDiallerRecord = {
  id?: string | number | null;
  diallerRecordId?: string | number | null;
  callTraceId?: string | number | null;
  clientId?: string | number | null;
  queueId?: string | number | null;
  queueName?: string | null;
  campaignName?: string | null;
  trials?: string | number | null;
  scheduledAtUtc?: string | null;
  dialledAtUtc?: string | null;
  lastCallAtUtc?: string | null;
  createdAtUtc?: string | null;
  updatedAtUtc?: string | null;
  status?: string | null;
  diallerStatus?: string | null;
  connectedToAgent?: boolean | number | string | null;
  agentId?: string | number | null;
  agentName?: string | null;
  callCode?: string | number | null;
  callCodeDetails?: string | null;
  callResult?: string | null;
  fullName?: string | null;
  leadName?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  normalizedPhone?: string | null;
  email?: string | null;
  leadId?: string | null;
  wixId?: string | null;
  contactId?: string | null;
  canonicalContactId?: string | null;
  intentId?: string | null;
  interestId?: string | null;
  observation?: string | null;
  crmObservation?: string | null;
  lead?: CrmLead | null;
};

export type CrmDiallerQueueOption = {
  queueId: string | number;
  queueName?: string | null;
  campaignName?: string | null;
  label?: string | null;
  active?: boolean | number | string | null;
};

export type CrmDiallerListResponse = {
  records?: CrmDiallerRecord[];
  rows?: CrmDiallerRecord[];
  items?: CrmDiallerRecord[];
  total?: number;
  limit?: number;
  offset?: number;
  filters?: Record<string, string | number | boolean | null>;
  options?: {
    queues?: Array<{ queueId: string | number; queueName?: string | null; campaignName?: string | null }>;
    statuses?: string[];
  };
};

export type CrmDiallerQueuesResponse = {
  queues?: CrmDiallerQueueOption[];
  records?: CrmDiallerQueueOption[];
  rows?: CrmDiallerQueueOption[];
  items?: CrmDiallerQueueOption[];
  total?: number;
};

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function buildQuery(params: Record<string, string | number | boolean | null | undefined>) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    query.set(key, String(value));
  }

  const text = query.toString();
  return text ? `?${text}` : "";
}

async function fetchCanonicalCrmReadJson<T>(path: string, options: RequestInit = {}) {
  if (CANONICAL_READ_API_BASE_URL === API_BASE_URL) {
    return fetchJson<T>(path, options);
  }

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(resolveUrl(CANONICAL_READ_API_BASE_URL, path), {
    ...options,
    headers,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const apiError = payload && typeof payload === "object" && "error" in payload ? payload.error : null;
    const message =
      typeof apiError === "string"
        ? apiError
        : apiError && typeof apiError === "object" && "message" in apiError
          ? String(apiError.message)
          : response.statusText;
    throw new Error(message || "CRM request failed.");
  }

  return payload as T;
}

async function fetchDirectJson<T>(url: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(readCrmApiError(payload, response.statusText));
  }

  return payload as T;
}

function readCrmApiError(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object") {
    const error = "error" in payload ? payload.error : "message" in payload ? payload.message : null;
    if (typeof error === "string" && error.trim()) {
      return error;
    }
    if (error && typeof error === "object" && "message" in error) {
      const message = error.message;
      if (typeof message === "string" && message.trim()) {
        return message;
      }
    }
  }

  return fallback || "CRM request failed.";
}

export function listCrmLeads(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmLeadListResponse>(`${BASE_PATH}/leads${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export type DispatchContact = {name: string | null; email: string | null; phone: string};
export type PensionEmailConflict = {email:string;reviewToken:string;current:{id:string;name:string;phones:string[];emails:string[]};other:{id:string;name:string;phones:string[];emails:string[]}};
export async function saveCrmPensionContactEmail(token: string, phone: string, email: string) {
  const response=await fetch(resolveUrl(CANONICAL_READ_API_BASE_URL,`${BASE_PATH}/dispatch/contact-email`),{method:'POST',headers:{...authHeaders(token),'Content-Type':'application/json'},body:JSON.stringify({phone,email})});
  const payload=await response.json().catch(()=>null);
  if(response.status===409&&payload?.error?.code==='crm_email_conflict'&&payload.conflict)return {action:'email-conflict',conflict:payload.conflict as PensionEmailConflict};
  if(!response.ok)throw new Error(readCrmApiError(payload,'Emailul nu a putut fi salvat în CRM.'));
  return payload as {action:string;conflict?:PensionEmailConflict};
}
export function linkCrmPensionContactEmail(token:string,phone:string,email:string,conflict:PensionEmailConflict){
  return fetchCanonicalCrmReadJson<{action:string;contactId:string}>(`${BASE_PATH}/dispatch/contact-email/link`,{method:'POST',headers:authHeaders(token),body:JSON.stringify({phone,email,currentContactId:conflict.current.id,otherContactId:conflict.other.id,reviewToken:conflict.reviewToken,confirmSamePerson:true})});
}
export function loadCrmDispatchContact(token: string, phone: string) {
  return fetchCanonicalCrmReadJson<{contact: DispatchContact | null}>(
    `${BASE_PATH}/dispatch${buildQuery({phone})}`, {headers: authHeaders(token), signal: AbortSignal.timeout(4500)},
  );
}
export function loadCrmDispatchRouting(token: string, phone: string) {
  return fetchCanonicalCrmReadJson<{automatic: boolean}>(
    `${BASE_PATH}/dispatch${buildQuery({phone,routing:true})}`, {headers: authHeaders(token), signal: AbortSignal.timeout(4500)},
  );
}

export function findCrmLeadByPhone(token: string, phone: string) {
  return fetchCanonicalCrmReadJson<{ phone: string; lead: CrmLead | null }>(
    `${BASE_PATH}/leads/by-phone${buildQuery({ phone })}`,
    {
      headers: authHeaders(token),
    },
  );
}

export function listCrmSales(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmSalesResponse>(`${BASE_PATH}/sales${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export function getCrmLeadQuickReport(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmQuickReportDetailsResponse>(
    `${BASE_PATH}/quick-report/latest${buildQuery(params)}`,
    {
      headers: authHeaders(token),
    },
  );
}

export async function getCrmSaleHistory(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  try {
    return await fetchCanonicalCrmReadJson<CrmSaleHistoryResponse>(`${BASE_PATH}/sales/history${buildQuery(params)}`, {
      headers: authHeaders(token),
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeout);
  }
}

export function listCrmLeadIntents(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmLeadIntentResponse>(`${BASE_PATH}/lead-intents${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export function listScheduledCrmCalls(token: string, date: string, signal?: AbortSignal) {
  return fetchCanonicalCrmReadJson<ScheduledCallsResponse>(`${BASE_PATH}/scheduled-calls${buildQuery({ date })}`, {
    headers: authHeaders(token), signal,
  });
}

export function listAttentionCrmCalls(token: string, days: number, signal?: AbortSignal) {
  return fetchCanonicalCrmReadJson<AttentionCallsResponse>(`${BASE_PATH}/scheduled-calls${buildQuery({view: "attention", days})}`, {
    headers: authHeaders(token), signal,
  });
}

export function getScheduledWhatsAppConversation(token: string, intentId: string, date: string, signal?: AbortSignal) {
  return fetchCanonicalCrmReadJson<ScheduledWhatsAppConversation>(`${BASE_PATH}/scheduled-calls/${encodeURIComponent(intentId)}/whatsapp${buildQuery({ date })}`, {
    headers: { Authorization: `Bearer ${token}` }, signal,
  });
}

export function reserveCrmLeadIntent(
  token: string,
  interestId: string,
  payload: CrmLeadIntentReservationPayload,
) {
  return fetchCanonicalCrmReadJson<CrmLeadIntentReservationResponse>(
    `${BASE_PATH}/lead-intents/${encodeURIComponent(interestId)}/reservation`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    },
  );
}

export function createCrmAsapIntent(token: string, payload: CreateCrmAsapIntentPayload) {
  return fetchCanonicalCrmReadJson<CreateCrmAsapIntentResponse>(`${BASE_PATH}/lead-intents`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function listCrmHighLevelFunnels(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmHighLevelFunnelResponse>(
    `${BASE_PATH}/high-level-funnels${buildQuery(params)}`,
    {
      headers: authHeaders(token),
    },
  );
}

export function listCrmAgentReport(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmAgentReportResponse>(`${BASE_PATH}/agent-activity${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export function listCrmDiallerRecords(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmDiallerListResponse>(`${BASE_PATH}/dialler${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export function listCrmDiallerQueues(token: string) {
  return fetchCanonicalCrmReadJson<CrmDiallerQueuesResponse>(`${BASE_PATH}/dialler/queues`, {
    headers: authHeaders(token),
  });
}

export function updateCrmLead(token: string, id: string, payload: CrmLeadUpdatePayload) {
  return fetchJson<{ success: boolean; lead: CrmLead; languageSync?: unknown }>(
    `${BASE_PATH}/leads/${encodeURIComponent(id)}`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    },
  );
}

export function addCrmLeadPhone(token: string, id: string, payload: { phone: string; agent?: string }) {
  return fetchCanonicalCrmReadJson<{
    success: boolean;
    phone?: CrmContactPhone | null;
    normalizedPhone?: string | null;
    contact?: { phones?: CrmContactPhone[] };
    lead?: CrmLead | null;
  }>(`${BASE_PATH}/leads/${encodeURIComponent(id)}/phones`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}
export function queueCrmSmsSequence(
  token: string,
  id: string,
  payload: { type: "buy" | "skeptic"; intentId?: string; serviceKey?: string; agent?: string },
) {
  return fetchJson<{ success: boolean; queued: number; lead: CrmLead }>(
    `${BASE_PATH}/leads/${encodeURIComponent(id)}/sms-sequence`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    },
  );
}

export function queueCrmEmailSequence(token: string, id: string, payload: CrmEmailSequencePayload) {
  return fetchJson<{ success: boolean; lead: CrmLead; message?: string }>(
    `${BASE_PATH}/leads/${encodeURIComponent(id)}/email-sequence`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    },
  );
}

export function listCrmMissedCalls(token: string, limit = 10) {
  return fetchJson<{ calls?: CrmMissedCall[]; items?: CrmMissedCall[]; count?: number }>(
    `${BASE_PATH}/missed-calls${buildQuery({ limit })}`,
    {
      headers: authHeaders(token),
    },
  );
}

export function listCrmInboundSms(
  token: string,
  params: Record<string, string | number | boolean | null | undefined>,
) {
  return fetchCanonicalCrmReadJson<CrmInboundSmsResponse>(`${BASE_PATH}/inbound-sms${buildQuery(params)}`, {
    headers: authHeaders(token),
  });
}

export function closeCrmInboundSmsCase(token: string, payload: CloseCrmInboundSmsCasePayload) {
  return fetchCanonicalCrmReadJson<{ success?: boolean; sms?: CrmInboundSms; item?: CrmInboundSms; message?: string }>(
    `${BASE_PATH}/inbound-sms/close-case`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({
        status: "answered",
        ...payload,
      }),
    },
  );
}

export function searchCrmActivity(
  token: string,
  params: { contactId?: string | null; email?: string | null; phone?: string | null; limit?: number } | string,
) {
  const query = typeof params === "string" ? { email: params } : params;
  return fetchCanonicalCrmReadJson<{ activities?: CrmActivity[]; items?: CrmActivity[] }>(
    `${BASE_PATH}/activity${buildQuery(query)}`,
    {
      headers: authHeaders(token),
    },
  );
}

export function sendManualCrmEmail(token: string, payload: ManualCrmEmailPayload) {
  return fetchJson<{ success: boolean; result?: string; message?: string }>(`${BASE_PATH}/manual-email`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function sendPensionServiceLink(token:string,payload:{service:string;channel:'email'|'whatsapp'|'sms';email:string;phone:string;requestId:string}) {
  return fetchCanonicalCrmReadJson<{status:string;providerMessageId?:string;errorMessage?:string}>(`${BASE_PATH}/pension-service-message`,{
    method:'POST',headers:authHeaders(token),body:JSON.stringify(payload),
  });
}

export function sendPublicManualCrmEmail(payload: ManualCrmEmailPayload) {
  return fetchCanonicalCrmReadJson<{ success: boolean; result?: string; message?: string }>(`${BASE_PATH}/manual-email`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function sendCrmComposerSms(token:string,kind:'contact'|'booking',id:string,payload:{requestId:string;text:string;expectedPhone:string}){
 return fetchJson<{success:boolean;status:string;providerMessageId:string|null;errorMessage?:string|null}>(`${BASE_PATH}/${kind==='contact'?'contacts':'scheduled-calls'}/${encodeURIComponent(id)}/sms/replies`,{method:'POST',headers:authHeaders(token),body:JSON.stringify(payload)});
}

export function sendManualCrmSms(token: string, payload: ManualCrmSmsPayload) {
  return fetchJson<{ success: boolean; result?: string; message?: string; providerMessageId?:string|null }>(`${BASE_PATH}/manual-sms`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function sendPublicManualCrmSms(payload: PublicManualCrmSmsPayload) {
  return fetchCanonicalCrmReadJson<{ success: boolean; result?: string; message?: string }>(`${BASE_PATH}/manual-sms`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function insertManualCrmLead(token: string, payload: ManualCrmLeadPayload) {
  return fetchDirectJson<ManualCrmLeadCreateResponse | null>(ASAP_LEAD_API_URL, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function stopCrmLeadDialler(token: string, payload: StopCrmLeadDiallerPayload) {
  return fetchCanonicalCrmReadJson<StopCrmLeadDiallerResponse>(`${BASE_PATH}/dialler/stop`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function scheduleManualCrmEmail(token: string, payload: ManualCrmEmailPayload) {
  return fetchJson<{ success: boolean; campaign: unknown }>(`${BASE_PATH}/email-campaigns`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      status: "to_send",
      campaign: payload.campaign || "manual-crm",
      ...payload,
    }),
  });
}

export function queueManualCrmSms(token: string, payload: ManualCrmSmsPayload) {
  return fetchJson<{ success: boolean; sms: unknown }>(`${BASE_PATH}/sms-campaigns`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export type WhatsAppReplyResult = { id: string; status: string; providerMessageId: string | null; errorCode: string | null; errorMessage: string | null; channel?:'mediatel'|'agents';channelLabel?:string };
export type WhatsAppReplyRouting={channel:'mediatel'|'agents';channelLabel:string;reason:string;available:boolean};
export function getWhatsAppReplyRouting(token:string,kind:'contact'|'booking',id:string){return fetchCanonicalCrmReadJson<WhatsAppReplyRouting>(`${BASE_PATH}/${kind==='contact'?'contacts':'scheduled-calls'}/${encodeURIComponent(id)}/whatsapp/reply-routing`,{headers:authHeaders(token),cache:'no-store'});}
export function sendScheduledWhatsAppReply(token: string, intentId: string, body: ComposerRequest & {expectedPhone: string}) {
  return fetchCanonicalCrmReadJson<WhatsAppReplyResult>(    `${BASE_PATH}/scheduled-calls/${encodeURIComponent(intentId)}/whatsapp/replies`, {
      method: 'POST', headers: authHeaders(token), body: JSON.stringify(body),
    });
}
export type ComposerTemplate = {name:string;language:string;components:Array<{type:string;text?:string;format?:string;buttons?:Array<{url?:string}>}>};
export type ComposerRequest = {requestId:string;text?:string;pictureId?:string;templateName?:string;templateLanguage?:string;parameters?:Record<string,string>;headerUrl?:string};
export function getComposerTemplates(token:string){return fetchCanonicalCrmReadJson<{templates:ComposerTemplate[]}>(`${BASE_PATH}/whatsapp-composer/templates`,{headers:authHeaders(token)});}

export type ContactPhoneHistory = Omit<ScheduledPhoneHistory,"intentId"> & {contactId:string};
export function getContactPhoneHistory(token:string,contactId:string,signal?:AbortSignal,fresh=false,page=0) {
 if(signal?.aborted)return Promise.reject(new DOMException('Aborted','AbortError'));
 return readPhoneHistoryCached(token,`contact:${contactId}:page:${page}`,()=>fetchCanonicalCrmReadJson<ContactPhoneHistory>(`${BASE_PATH}/contacts/${encodeURIComponent(contactId)}/history?page=${page}`,{headers:authHeaders(token),cache:'no-store'}),fresh);
}
export function sendContactWhatsAppReply(token:string,contactId:string,body:ComposerRequest & {expectedPhone:string}) {
 return fetchCanonicalCrmReadJson<WhatsAppReplyResult>(`${BASE_PATH}/contacts/${encodeURIComponent(contactId)}/whatsapp/replies`,{method:"POST",headers:authHeaders(token),body:JSON.stringify(body)});
}

export type AttentionContact = {chatbotHandoff?:{reason:string;requestedAtUtc:string|null;summary:string};assignment?:LeadAssignment|null;contactId:string;name:string;phone:string|null;primaryPhone:string|null;channel:"whatsapp"|"call";atUtc:string;text:string|null;bookingId:string|null;appointmentAtUtc:string|null};
export type CrmAttentionResponse = {overdue:ScheduledCallRow[];returned:AttentionContact[];willBuy:AttentionContact[];other:AttentionContact[];lookbackDays:number;asOfUtc:string;timeZone:string;warnings:string[]};
export function listCrmAttention(token:string,days:number,signal?:AbortSignal){
 return fetchCanonicalCrmReadJson<CrmAttentionResponse>(`${BASE_PATH}/attention${buildQuery({days})}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store',signal});
}
export function prefetchAttentionPhoneHistories(token:string,report:CrmAttentionResponse,signal?:AbortSignal){
 const targets=new Map<string,()=>Promise<unknown>>();
 for(const row of report.overdue)if(row.phone)targets.set(`booking:${row.intentId}`,()=>getScheduledPhoneHistory(token,row.intentId,signal));
 for(const row of [...report.returned,...(report.willBuy||[]),...report.other])if(row.phone)targets.set(`contact:${row.contactId}`,()=>getContactPhoneHistory(token,row.contactId,signal));
 return warmPhoneHistories([...targets.values()],signal);
}

export function assignCrmLead(token:string,contactId:string,agent:string){return fetchCanonicalCrmReadJson<{success:boolean;assignment:LeadAssignment}>(`${BASE_PATH}/contacts/${encodeURIComponent(contactId)}/assignment`,{method:"POST",headers:authHeaders(token),body:JSON.stringify({agent})});}

export async function getPhoneHistoryAttachment(token:string,targetKind:"contact"|"booking",id:string,messageId:string,signal?:AbortSignal):Promise<Blob>{
 const path=`${BASE_PATH}/${targetKind==="contact"?"contacts":"scheduled-calls"}/${encodeURIComponent(id)}/history/media/${encodeURIComponent(messageId)}`;
 const response=await fetch(resolveUrl(CANONICAL_READ_API_BASE_URL,path),{headers:authHeaders(token),cache:"no-store",signal});
 if(!response.ok)throw new Error("Fișierul nu mai este disponibil în WhatsApp.");
 const blob=await response.blob();
 if(blob.size>32*1024*1024||!["image/jpeg","image/png","image/webp","image/gif","application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","text/plain","video/mp4","video/3gpp","video/webm","audio/aac","audio/amr","audio/mpeg","audio/mp4","audio/ogg","audio/webm","audio/wav"].includes(blob.type.split(";")[0]))throw new Error("Formatul fotografiei nu este acceptat.");
 return blob;
}
export async function getPhoneHistoryImage(token:string,targetKind:"contact"|"booking",id:string,messageId:string,signal?:AbortSignal):Promise<Blob>{
 const blob=await getPhoneHistoryAttachment(token,targetKind,id,messageId,signal);
 if(!["image/jpeg","image/png","image/webp","image/gif"].includes(blob.type))throw new Error("Unsupported photo format.");return blob;
}
export async function getReplyPictureImage(token:string,messageId:string,signal?:AbortSignal):Promise<Blob>{
 const r=await fetch(resolveUrl(CANONICAL_READ_API_BASE_URL,`${BASE_PATH}/whatsapp/reply-pictures/${encodeURIComponent(messageId)}`),{headers:authHeaders(token),cache:'no-store',signal});if(!r.ok)throw Error('Picture unavailable.');const blob=await r.blob();if(!['image/jpeg','image/png','application/pdf'].includes(blob.type)||blob.size>(blob.type==='application/pdf'?50:5)*1024*1024)throw Error('Picture unavailable.');return blob;
}
export function getCrmEmailHistory(token:string,kind:"contact"|"booking",id:string,cursor:string|null=null,signal?:AbortSignal){
 return fetchCanonicalCrmReadJson<{items:CrmEmailHistoryEvent[];nextCursor:string|null;systemArchivePending?:boolean}>(BASE_PATH+"/"+(kind==="contact"?"contacts":"scheduled-calls")+"/"+encodeURIComponent(id)+"/emails"+(cursor?"?cursor="+encodeURIComponent(cursor):""),{headers:authHeaders(token),cache:"no-store",signal});
}
export function getCrmEmailBody(token:string,kind:"contact"|"booking",id:string,messageId:string){
 return fetchCanonicalCrmReadJson<CrmEmailBody>(BASE_PATH+"/"+(kind==="contact"?"contacts":"scheduled-calls")+"/"+encodeURIComponent(id)+"/emails/"+encodeURIComponent(messageId.replace(/^email:/,"")),{headers:authHeaders(token),cache:"no-store"});
}
export function getCrmEmailConnections(token:string){return fetchCanonicalCrmReadJson<{sentCopy?:"ready"|"reconnect";sentCopyIssues?:{review:number};mailboxes:{mailbox:string;Connected?:number;LastSyncAtUtc?:string|null;LastError?:string|null;BackfillComplete?:boolean}[];redirectUri:string}>(BASE_PATH+"/email-connections",{headers:authHeaders(token),cache:"no-store"});}
export function connectCrmEmail(token:string,mailbox:string){return fetchCanonicalCrmReadJson<{url:string}>(BASE_PATH+"/email-connections/connect",{method:"POST",headers:authHeaders(token),body:JSON.stringify({mailbox})});}

export function getCrmStripeHistory(token:string,kind:"contact"|"booking",id:string,cursor:string|null=null,signal?:AbortSignal){
 return fetchCanonicalCrmReadJson<{items:CrmStripeEvent[];nextCursor:string|null}>(BASE_PATH+"/"+(kind==="contact"?"contacts":"scheduled-calls")+"/"+encodeURIComponent(id)+"/stripe-events"+(cursor?"?cursor="+encodeURIComponent(cursor):""),{headers:authHeaders(token),cache:"no-store",signal});
}

export function getCrmHistoryContactByPhone(token:string,phone:string){
 return fetchCanonicalCrmReadJson<{found:boolean;contact:{id:string}|null;phones:CrmContactPhone[]}>(`${BASE_PATH}/canonical/contact${buildQuery({phone})}`,{headers:authHeaders(token),cache:"no-store"});
}

export type ManualPaymentEvent={kind:"payment";id:string;atUtc:string;amount:number;currency:string;label:string;reference:string;actor:string;paidDate:string;plan:string;note:string};

export function getLeadPrivateDataAvailability(token:string,id:string){return fetchCanonicalCrmReadJson<{hasPrivateData:boolean}>(`${BASE_PATH}/contacts/${encodeURIComponent(id)}/private-data`,{headers:authHeaders(token),cache:"no-store"});}
export function revealLeadPrivateData(token:string,id:string,password:string){return fetchCanonicalCrmReadJson<{sections:{text:string}[];expiresAt:string}>(`${BASE_PATH}/contacts/${encodeURIComponent(id)}/private-data`,{method:"POST",headers:{...authHeaders(token),"Content-Type":"application/json"},body:JSON.stringify({password}),cache:"no-store"});}

export async function getWhatsAppDayDownload(token:string,kind:'contact'|'booking',id:string,messageId:string):Promise<{blob:Blob;fileName:string;missing:number}>{
 const path=`${BASE_PATH}/${kind==='contact'?'contacts':'scheduled-calls'}/${encodeURIComponent(id)}/whatsapp-media/day/${encodeURIComponent(messageId)}`;
 const response=await fetch(resolveUrl(CANONICAL_READ_API_BASE_URL,path),{headers:authHeaders(token),cache:'no-store'});
 if(!response.ok){let message='Unable to download attachments. Please retry.';try{const data=await response.json();if(typeof data.error==='string')message=data.error;}catch{}throw Error(message);}
 if(response.headers.get('content-type')?.split(';')[0]!=='application/zip')throw Error('Unexpected download response. Please retry.');
 const disposition=response.headers.get('content-disposition')||'',fileName=/filename="([A-Za-z0-9_.-]+)"/.exec(disposition)?.[1]||'WhatsApp-attachments.zip';
 return{blob:await response.blob(),fileName,missing:Number(response.headers.get('x-whatsapp-missing-files')||0)};
}


export type CallListeningMark={atUtc:string;actor:string|null};
export type ListeningRecording={recordingId:number;durationMs:number|null;transcription:CallTranscription|null};
export type ListeningCall={callId:string;mark:CallListeningMark;atUtc:string|null;endedAtUtc:string|null;agent:string|null;callcode:string|null;available:boolean;recordings:ListeningRecording[]};
export type CallsToListenReport={totalLeads:number;totalCalls:number;offset:number;limit:number;rows:{contactId:string;name:string;phone:string|null;calls:ListeningCall[]}[]};
const listeningTargetPath=(kind:'contact'|'booking',id:string)=>BASE_PATH+'/'+(kind==='contact'?'contacts':'scheduled-calls')+'/'+encodeURIComponent(id);
export function getCallListeningMarks(token:string,kind:'contact'|'booking',id:string,signal?:AbortSignal){return fetchCanonicalCrmReadJson<{contactId:string;marks:Record<string,CallListeningMark>}>(listeningTargetPath(kind,id)+'/call-listening',{headers:authHeaders(token),cache:'no-store',signal});}
export function setCallListeningLabel(token:string,kind:'contact'|'booking',id:string,callId:string,body:{requestId:string;marked:boolean}){return fetchCanonicalCrmReadJson<{callId:string;marked:boolean;review?:CallListeningMark}>(listeningTargetPath(kind,id)+'/calls/'+encodeURIComponent(callId)+'/listening',{method:'POST',headers:{...authHeaders(token),'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});}
export function getCallsToListen(token:string,offset=0,search='',signal?:AbortSignal){return fetchCanonicalCrmReadJson<CallsToListenReport>(BASE_PATH+'/calls-to-listen?'+new URLSearchParams({offset:String(offset),search}),{headers:authHeaders(token),cache:'no-store',signal});}
export async function getCallListeningAudio(token:string,contactId:string,callId:string,recordingId:number,signal?:AbortSignal){
 const path=listeningTargetPath('contact',contactId)+'/calls/'+encodeURIComponent(callId)+'/recordings/'+recordingId+'/audio';
 const response=await fetch(CANONICAL_READ_API_BASE_URL.replace(/\/+$/,'')+path,{headers:authHeaders(token),cache:'no-store',signal});
 if(!response.ok)throw Error(response.status===404?'The recording is not ready yet. Please retry shortly.':'Unable to load this recording. Please retry.');
 const blob=await response.blob();if(!blob.type.startsWith('audio/')||blob.size<16||blob.size>25*1024*1024)throw Error('The recording could not be played.');return blob;
}

export type AgentMessageTemplate = {id:string;name:string;text:string|null;body?:string};
export function getComposerAgentTemplates(token:string){return fetchCanonicalCrmReadJson<{templates:AgentMessageTemplate[];agentName:string|null;error:string|null}>(`${BASE_PATH}/whatsapp-composer/agent-templates`,{headers:authHeaders(token)});}
