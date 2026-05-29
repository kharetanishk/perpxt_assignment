export type Side = "long" | "short";

//user
export interface User {
  userId: string;
  availableBalance: number;
  lockedMargin: number;
  realizedPnl: number;
}

export interface Position {
  symbol: string;
  side: Side;
  quantity: number;
  averageEntryPrice: number;
  margin: number;
  leverage: number;
}

export interface RestingOrder {
  orderId: string;
  userId: string;
  symbol: string;
  side: Side;
  price: number;
  quantity: number;
  originalQuantity: number;
  leverage: number;
  createdAt: number;
}

export interface Fill {
  price: number;
  quantity: number;
  makerOrderId: string;
  makerUserId: string;
  takerUserId: string;
}

export interface Order {
  orderId: string;
  userId: string;
  symbol: string;
  side: Side;
  type: "limit" | "market";
  price: number;
  quantity: number;
  filledQuantity: number;
  status: string;
  leverage: number;
}

//users -> userId -> user
export const users = new Map<string, User>();

//positions of a user -> market symbol -> position
export const positions = new Map<string, Map<string, Position>>();
//orders of a user -> orderId -> order
export const orders = new Map<string, Order>();

//bids and asks of a market -> orderId -> order
export let bids: RestingOrder[] = [];
export let asks: RestingOrder[] = [];

//insurance fund
export let insuranceFund = 0;

//mark prices of a market -> symbol -> mark price
export const markPrices = new Map<string, number>();

//Reset all users, balances, positions, orders, funding, insurance fund ad mrk price
export function resetState() {
  users.clear();
  positions.clear();
  orders.clear();
  bids = [];
  asks = [];
  insuranceFund = 0;
  markPrices.clear();
}

//get the positions of a user
export function getUserPositions(userId: string): Map<string, Position> {
  if (!positions.has(userId)) positions.set(userId, new Map());
  return positions.get(userId)!;
}

//get the mark price of a symbol
export function getMarkPrice(symbol: string): number {
  return markPrices.get(symbol) ?? 0;
}

//remove the resting order from the book
export function removeRestingOrder(orderId: string, side: Side) {
  const book = side === "long" ? bids : asks;
  const idx = book.findIndex((o) => o.orderId === orderId);
  if (idx >= 0) book.splice(idx, 1);
}

//adjust the insurance fund
export function adjustInsuranceFund(delta: number) {
  insuranceFund += delta;
}

//set krdo insurance fund
export function setInsuranceFund(value: number) {
  insuranceFund = value;
}

//get the insurance fund balance
export function getInsuranceFundBalance() {
  return insuranceFund;
}
