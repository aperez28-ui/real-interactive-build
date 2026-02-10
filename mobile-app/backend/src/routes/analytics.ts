import { Router } from "express";
import { getProgressInsights } from "../controllers/analyticsController.js";

export const analyticsRouter = Router();

analyticsRouter.post("/progress", getProgressInsights);
