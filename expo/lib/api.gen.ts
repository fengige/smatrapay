// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface BlockResidentChatMemberInput {
  chatId: string;
  userId: string;
}
export interface BlockResidentChatMemberOutput {
  ok: boolean;
}
export function blockResidentChatMember(input: BlockResidentChatMemberInput): Promise<BlockResidentChatMemberOutput> {
  return api.post<BlockResidentChatMemberOutput>(`/api/public/resident/chat-blocks`, input);
}

export interface CheckTokenMeterInput {
  meterNumber: string;
}
export interface CheckTokenMeterOutput {
  meter: {
    meterNumber: string;
    type: string;
  } | null;
  support: {
    email: string | null;
    phone: string | null;
  };
}
export function checkTokenMeter(input: CheckTokenMeterInput): Promise<CheckTokenMeterOutput> {
  return api.post<CheckTokenMeterOutput>(`/api/public/resident/token-checker`, input);
}

export interface CreateResidentRequestInput {
  meterId: string;
  issueType: string;
  priority: "low" | "medium" | "high";
  description: string;
}
export interface CreateResidentRequestOutput {
  requestNumber: string;
}
export function createResidentRequest(input: CreateResidentRequestInput): Promise<CreateResidentRequestOutput> {
  return api.post<CreateResidentRequestOutput>(`/api/public/resident/requests`, input);
}

export interface GetResidentChatInput {
  id: string;
  before?: string;
}
export interface GetResidentChatOutput {
  chat: {
    id: string;
    kind: string;
    title: string;
    lastMessage: string | null;
    lastMessageAt: string | null;
    unread: number;
    muted: boolean;
    canSend: boolean;
    members: number;
  };
  messages: {
    id: string;
    senderId: string;
    senderName: string;
    mine: boolean;
    kind: string;
    text: string | null;
    attachmentName: string | null;
    deleted: boolean;
    edited: boolean;
    createdAt: string;
  }[];
  hasMore: boolean;
  blocked: {
    userId: string;
    name: string;
  }[];
  nextBefore: string | null;
}
export function getResidentChat(input: GetResidentChatInput): Promise<GetResidentChatOutput> {
  const { id, ...rest } = input;
  return api.get<GetResidentChatOutput>(`/api/public/resident/chats/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetResidentHomeOutput {
  name: string;
  paidThisMonth: number;
  activeRequests: number;
  unreadNotifications: number;
  meters: {
    id: string;
    meterNumber: string;
    type: string;
    status: string | null;
    unitNumber: string;
    propertyName: string;
    pricePerUnit: number;
    lastPurchaseAt: string | null;
  }[];
  recentPurchases: {
    id: string;
    meterNumber: string;
    meterType: string;
    amount: number;
    status: string;
    createdAt: string;
    receipt: string | null;
    error: string | null;
  }[];
}
export function getResidentHome(): Promise<GetResidentHomeOutput> {
  return api.get<GetResidentHomeOutput>(`/api/public/resident/home`);
}

export interface GetResidentProfileOutput {
  name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  username: string | null;
}
export function getResidentProfile(): Promise<GetResidentProfileOutput> {
  return api.get<GetResidentProfileOutput>(`/api/public/resident/profile`);
}

export interface GetResidentPurchaseInput {
  id: string;
}
export interface GetResidentPurchaseOutput {
  id: string;
  meterNumber: string;
  meterType: string;
  amount: number;
  status: string;
  createdAt: string;
  receipt: string | null;
  error: string | null;
  phone: string | null;
  token: {
    token: string;
    units: number | null;
    netAmount: number | null;
  } | null;
}
export function getResidentPurchase(input: GetResidentPurchaseInput): Promise<GetResidentPurchaseOutput> {
  const { id, ...rest } = input;
  return api.get<GetResidentPurchaseOutput>(`/api/public/resident/purchases/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListCheckedTokensInput {
  meterNumber: string;
}
export interface ListCheckedTokensOutput {
  tokens: {
    date: string;
    property: string | null;
    unit: string | null;
    meterNumber: string;
    token: string | null;
    units: number;
    amount: number;
    reference: string | null;
    status: string;
  }[];
}
export function listCheckedTokens(input: ListCheckedTokensInput): Promise<ListCheckedTokensOutput> {
  return api.post<ListCheckedTokensOutput>(`/api/public/resident/token-checker/tokens`, input);
}

export interface ListResidentChatsOutput {
  chats: {
    id: string;
    kind: string;
    title: string;
    lastMessage: string | null;
    lastMessageAt: string | null;
    unread: number;
    muted: boolean;
    canSend: boolean;
    members: number;
  }[];
  unreadTotal: number;
}
export function listResidentChats(): Promise<ListResidentChatsOutput> {
  return api.get<ListResidentChatsOutput>(`/api/public/resident/chats`);
}

export interface ListResidentNotificationsOutput {
  notifications: {
    id: string;
    title: string;
    message: string | null;
    readAt: string | null;
    createdAt: string;
  }[];
}
export function listResidentNotifications(): Promise<ListResidentNotificationsOutput> {
  return api.get<ListResidentNotificationsOutput>(`/api/public/resident/notifications`);
}

export interface ListResidentPurchasesOutput {
  purchases: {
    id: string;
    meterNumber: string;
    meterType: string;
    amount: number;
    status: string;
    createdAt: string;
    receipt: string | null;
    error: string | null;
  }[];
}
export function listResidentPurchases(): Promise<ListResidentPurchasesOutput> {
  return api.get<ListResidentPurchasesOutput>(`/api/public/resident/purchases`);
}

export interface ListResidentRequestsOutput {
  requests: {
    id: string;
    requestNumber: string;
    issueType: string;
    status: string;
    priority: string | null;
    description: string | null;
    createdAt: string;
  }[];
}
export function listResidentRequests(): Promise<ListResidentRequestsOutput> {
  return api.get<ListResidentRequestsOutput>(`/api/public/resident/requests`);
}

export interface MarkResidentChatReadInput {
  id: string;
}
export interface MarkResidentChatReadOutput {
  ok: boolean;
}
export function markResidentChatRead(input: MarkResidentChatReadInput): Promise<MarkResidentChatReadOutput> {
  const { id, ...rest } = input;
  return api.post<MarkResidentChatReadOutput>(`/api/public/resident/chats/${encodeURIComponent(String(id))}/read`, rest);
}

export interface MarkResidentNotificationsReadOutput {
  ok: boolean;
}
export function markResidentNotificationsRead(): Promise<MarkResidentNotificationsReadOutput> {
  return api.post<MarkResidentNotificationsReadOutput>(`/api/public/resident/notifications`);
}

export interface QuoteResidentPurchaseInput {
  meterId: string;
  amount: number;
}
export interface QuoteResidentPurchaseOutput {
  totalToPay: number;
  netAmount: number;
  commissionAmount: number;
  vatAmount: number;
  estimatedUnits: number | null;
  pricePerUnit: number;
}
export function quoteResidentPurchase(input: QuoteResidentPurchaseInput): Promise<QuoteResidentPurchaseOutput> {
  return api.post<QuoteResidentPurchaseOutput>(`/api/public/resident/purchases/quote`, input);
}

export interface ReportResidentChatMessageInput {
  id: string;
  reason: string;
}
export interface ReportResidentChatMessageOutput {
  ok: boolean;
}
export function reportResidentChatMessage(input: ReportResidentChatMessageInput): Promise<ReportResidentChatMessageOutput> {
  const { id, ...rest } = input;
  return api.post<ReportResidentChatMessageOutput>(`/api/public/resident/chat-messages/${encodeURIComponent(String(id))}/report`, rest);
}

export interface ResidentSignInInput {
  username: string;
  password: string;
  code?: string;
}
export interface ResidentSignInOutput {
  codeRequired: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
}
export function residentSignIn(input: ResidentSignInInput): Promise<ResidentSignInOutput> {
  return api.post<ResidentSignInOutput>(`/api/public/resident/sign-in`, input);
}

export interface ResidentSignOutOutput {
  ok: boolean;
}
export function residentSignOut(): Promise<ResidentSignOutOutput> {
  return api.post<ResidentSignOutOutput>(`/api/public/resident/sign-out`);
}

export interface RetryResidentPurchaseInput {
  id: string;
}
export interface RetryResidentPurchaseOutput {
  status: string;
  message: string | null;
}
export function retryResidentPurchase(input: RetryResidentPurchaseInput): Promise<RetryResidentPurchaseOutput> {
  const { id, ...rest } = input;
  return api.post<RetryResidentPurchaseOutput>(`/api/public/resident/purchases/${encodeURIComponent(String(id))}/retry`, rest);
}

export interface SendResidentChatMessageInput {
  id: string;
  text: string;
}
export interface SendResidentChatMessageOutput {
  id: string;
  senderId: string;
  senderName: string;
  mine: boolean;
  kind: string;
  text: string | null;
  attachmentName: string | null;
  deleted: boolean;
  edited: boolean;
  createdAt: string;
}
export function sendResidentChatMessage(input: SendResidentChatMessageInput): Promise<SendResidentChatMessageOutput> {
  const { id, ...rest } = input;
  return api.post<SendResidentChatMessageOutput>(`/api/public/resident/chats/${encodeURIComponent(String(id))}/messages`, rest);
}

export interface SetResidentChatMutedInput {
  id: string;
  muted: boolean;
}
export interface SetResidentChatMutedOutput {
  ok: boolean;
}
export function setResidentChatMuted(input: SetResidentChatMutedInput): Promise<SetResidentChatMutedOutput> {
  const { id, ...rest } = input;
  return api.post<SetResidentChatMutedOutput>(`/api/public/resident/chats/${encodeURIComponent(String(id))}/mute`, rest);
}

export interface StartResidentPurchaseInput {
  meterId: string;
  amount: number;
  phone: string;
  requestId: string;
}
export interface StartResidentPurchaseOutput {
  id: string;
  status: string;
  message: string | null;
}
export function startResidentPurchase(input: StartResidentPurchaseInput): Promise<StartResidentPurchaseOutput> {
  return api.post<StartResidentPurchaseOutput>(`/api/public/resident/purchases`, input);
}

export interface UnblockResidentChatMemberInput {
  userId: string;
}
export interface UnblockResidentChatMemberOutput {
  ok: boolean;
}
export function unblockResidentChatMember(input: UnblockResidentChatMemberInput): Promise<UnblockResidentChatMemberOutput> {
  return api.delete<UnblockResidentChatMemberOutput>(`/api/public/resident/chat-blocks` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface UpdateResidentProfileInput {
  name: string;
  phone?: string;
  address?: string;
}
export interface UpdateResidentProfileOutput {
  ok: boolean;
}
export function updateResidentProfile(input: UpdateResidentProfileInput): Promise<UpdateResidentProfileOutput> {
  return api.patch<UpdateResidentProfileOutput>(`/api/public/resident/profile`, input);
}
