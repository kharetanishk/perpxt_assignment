import {
  bids,
  asks,
  type Fill,
  type Position,
  type RestingOrder,
} from "../states/state.js";

export const MAINTENANCE_MARGIN_RATE = 0.005;

export function unrealizedPnl(pos: Position, mark: number): number {
  if (pos.side === "long") {
    return (mark - pos.averageEntryPrice) * pos.quantity;
  }
  return (pos.averageEntryPrice - mark) * pos.quantity;
}

export function sortedBids(symbol: string): RestingOrder[] {
  return bids
    .filter((b) => b.symbol === symbol)
    .sort((a, b) => b.price - a.price || a.createdAt - b.createdAt);
}

export function sortedAsks(symbol: string): RestingOrder[] {
  return asks
    .filter((a) => a.symbol === symbol)
    .sort((a, b) => a.price - b.price || a.createdAt - b.createdAt);
}

export function insertBid(order: RestingOrder) {
  bids.push(order);
}

export function insertAsk(order: RestingOrder) {
  asks.push(order);
}

export interface MatchResult {
  fills: Fill[];
  remainingQuantity: number;
  cancelledQuantity: number;
  marginLocked: number;
  marginUsed: number;
  marginReleased: number;
  status: string;
  reason?: string;
}
