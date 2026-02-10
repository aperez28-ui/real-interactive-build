import { Router } from "express";
import { verifyReceipt, getEntitlements } from "../controllers/subscriptionController.js";

export const subscriptionRouter = Router();

subscriptionRouter.post("/verify", verifyReceipt);
subscriptionRouter.get("/entitlements", getEntitlements);
