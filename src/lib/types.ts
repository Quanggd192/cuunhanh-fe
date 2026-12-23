import type { components } from "./api-types";

type S = components["schemas"];
export type User = S["User"];
export type Role = S["Role"];
export type Session = S["Session"];
export type Category = S["Category"];
export type Provider = S["Provider"];
export type ProviderPage = S["ProviderPage"];
export type ProviderMe = S["ProviderMe"];
export type ProviderInput = S["ProviderInput"];
export type Listing = S["Listing"];
export type ListingInput = S["ListingInput"];
export type Review = S["Review"];
export type RequestInput = S["RequestInput"];
export type RequestStatus = S["RequestStatus"];
export type ServiceRequest = S["ServiceRequest"];
export type NearbyRequest = S["NearbyRequest"];
export type Offer = S["Offer"];
export type OfferInput = S["OfferInput"];
export type Conversation = S["Conversation"];
export type Message = S["Message"];
export type Wallet = S["Wallet"];
export type WalletTransaction = S["WalletTransaction"];
export type Report = S["Report"];

/** Sự kiện Socket.IO từ BE. Tên sự kiện là hợp đồng chung hai bên. */
export interface RealtimeEvents {
  "offer.created": Offer;
  "message.created": Message;
  "conversation.read": { conversationId: string; readerId: string; readAt: string };
  "request.created": NearbyRequest;
  "request.updated": { id: string; status: RequestStatus };
}
export type RealtimeEvent = keyof RealtimeEvents;
