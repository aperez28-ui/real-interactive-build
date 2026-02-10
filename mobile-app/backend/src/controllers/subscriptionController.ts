import { Request, Response } from "express";
import { verifyPurchase, getUserEntitlements } from "../services/subscriptionService.js";

export function verifyReceipt(req: Request, res: Response) {
  const { receipt } = req.body as { receipt?: string };
  const userId = (req as Request & { userId?: string }).userId;
  if (!userId || !receipt) {
    return res.status(400).json({ error: "Missing receipt" });
  }

  const result = verifyPurchase(userId, receipt);
  return res.json(result);
}

export function getEntitlements(req: Request, res: Response) {
  const userId = (req as Request & { userId?: string }).userId;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  const entitlements = getUserEntitlements(userId);
  return res.json(entitlements);
}
