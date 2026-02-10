import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { authRouter } from "./routes/auth.js";
import { taskRouter } from "./routes/tasks.js";
import { schedulerRouter } from "./routes/scheduler.js";
import { aiRouter } from "./routes/ai.js";
import { analyticsRouter } from "./routes/analytics.js";
import { subscriptionRouter } from "./routes/subscription.js";
import { requireAuth } from "./middleware/auth.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/auth", authRouter);
app.use("/tasks", requireAuth, taskRouter);
app.use("/scheduler", requireAuth, schedulerRouter);
app.use("/ai", requireAuth, aiRouter);
app.use("/analytics", requireAuth, analyticsRouter);
app.use("/subscription", requireAuth, subscriptionRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`StudyFlow AI backend listening on ${port}`);
});
