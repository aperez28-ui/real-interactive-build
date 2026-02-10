import { Router } from "express";
import { buildSchedule } from "../controllers/schedulerController.js";

export const schedulerRouter = Router();

schedulerRouter.post("/suggest", buildSchedule);
