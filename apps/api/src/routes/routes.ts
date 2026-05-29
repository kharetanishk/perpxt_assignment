import { Router } from "express";
import { v4 as uuid } from "uuid";
import {
  users,
  orders,
  bids,
  asks,
  resetState,
  getUserPositions,
  getMarkPrice,
  getInsuranceFundBalance,
} from "../states/state.js";

import { unrealizedPnl } from "../engine/engine.js";

export const router: Router = Router();

//reset all states
router.post("/api/reset", (_req, res) => {
  resetState();
  res.json({ ok: true });
});

//user ko crte krdo
router.post("/api/users", (req, res) => {
  const { userId, initialBalance } = req.body;
  users.set(userId, {
    userId,
    availableBalance: initialBalance,
    lockedMargin: 0,
    realizedPnl: 0,
  });
  res.json({ userId });
});

//create order
router.post("/api/orders", (req, res) => {
  const {
    userId,
    symbol,
    side,
    type,
    price,
    quantity,
    leverage = 1,
  } = req.body;

  //check kro ki user exist krta hai ya nahi
  const user = users.get(userId);
  if (!user) {
    //nahi krta toh reject krdo
    return res.json({
      status: "rejected",
      reason: "user not found",
      fills: [],
      remainingQuantity: 0,
      cancelledQuantity: quantity,
      margin: { locked: 0, used: 0, released: 0 },
    });
  }

  const orderId = uuid();

  //match order with the book
  //yha pe matching engine logic aayega maine bhut try kiya nahi bna ..matching({...})
  const result = {
    userId,
    symbol,
    side,
    type,
    price,
    quantity,
    leverage,
    orderId,
  };

  //after matching order, set the order in the orders map
  //matching engine nahi tha to maine manually set kr dia hai !😭
  orders.set(orderId, {
    orderId,
    userId,
    symbol,
    side,
    type,
    price,
    quantity,
    filledQuantity:
      quantity - result.remainingQuantity - result.cancelledQuantity,
    status: result.status,
    leverage,
  });

  //return the order details yeh error show krega qki maine matching hi nahi kiya
  //just return krdiya
  res.json({
    orderId,
    status: result.status,
    reason: result.reason,
    fills: result.fills,
    remainingQuantity: result.remainingQuantity,
    cancelledQuantity: result.cancelledQuantity,
    margin: {
      locked: result.marginLocked,
      used: result.marginUsed,
      released: result.marginReleased,
    },
  });
});

//get the orderbook of a symbol
router.get("/api/orderbook/:symbol", (req, res) => {
  //get the symbol from the request params
  const { symbol } = req.params;
  //get the bids and asks from the book
  res.json({
    symbol,
    bids: bids
      .filter((b) => b.symbol === symbol)
      .sort((a, b) => b.price - a.price || a.createdAt - b.createdAt)
      .map((b) => ({
        orderId: b.orderId,
        userId: b.userId,
        price: b.price,
        quantity: b.quantity,
      })),
    asks: asks
      .filter((a) => a.symbol === symbol)
      .sort((a, b) => a.price - b.price || a.createdAt - b.createdAt)
      .map((a) => ({
        orderId: a.orderId,
        userId: a.userId,
        price: a.price,
        quantity: a.quantity,
      })),
  });
});

//get the balance of a user
router.get("/api/users/:userId/balance", (req, res) => {
  const user = users.get(req.params.userId);
  if (!user) return res.status(404).json({ error: "user not found" });

  const userPos = getUserPositions(req.params.userId);
  const markPrice = getMarkPrice("BTC-PERP");

  let unrealized = 0;
  let totalPositionMargin = 0;
  for (const pos of userPos.values()) {
    const mark = markPrice || pos.averageEntryPrice;
    unrealized += unrealizedPnl(pos, mark);
    totalPositionMargin += pos.margin;
  }

  res.json({
    userId: user.userId,
    availableBalance: user.availableBalance,
    lockedMargin: user.lockedMargin,
    totalEquity:
      user.availableBalance +
      user.lockedMargin +
      totalPositionMargin +
      unrealized,
    realizedPnl: user.realizedPnl,
  });
});

//get the insurance fund balance
router.get("/api/insurance-fund/:symbol", (req, res) => {
  res.json({ symbol: req.params.symbol, balance: getInsuranceFundBalance() });
});
