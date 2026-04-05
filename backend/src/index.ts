import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import { prisma } from "./lib/prisma";
import papersRouter from "./routes/papers";
import adminRouter from "./routes/admin";
import paymentsRouter from "./routes/payments";
import { startScraperCron } from "./jobs/scraperJob";

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Cron Jobs
startScraperCron();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(morgan("dev"));

// Health Check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// API Routes
app.use("/api/papers", papersRouter);
app.use("/api/admin", adminRouter);
app.use("/api/payments", paymentsRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("[Server Error]", err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

// Graceful Shutdown
const server = app.listen(PORT, () => {
  console.log(`🚀 Platform Backend running on port ${PORT}`);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully...");
  server.close();
  await prisma.$disconnect();
  process.exit(0);
});

export default app;
