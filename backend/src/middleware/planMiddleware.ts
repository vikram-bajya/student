import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Middleware to enforce plan-based limits (AI query limits)
 */
export const planMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 1. Check if user is PRO but plan has expired
    if (user.plan === "PRO") {
      if (user.planExpiresAt && new Date(user.planExpiresAt) < now) {
        // Plan expired, downgrade character temporarily in this request
        user.plan = "FREE";
      } else {
        // Active Pro plan, unlimited access
        return next();
      }
    }

    // 2. Handle FREE users - Enforce daily limit (3 AI queries)
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { aiQueryCount: true, aiQueryResetDate: true },
    });

    if (!dbUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const resetDate = dbUser.aiQueryResetDate ? new Date(dbUser.aiQueryResetDate) : null;
    const isDifferentDay = !resetDate || resetDate.getTime() < today.getTime();

    if (isDifferentDay) {
      // It's a new day, reset counter in background
      await prisma.user.update({
        where: { id: user.id },
        data: {
          aiQueryCount: 0,
          aiQueryResetDate: today,
        },
      });
      return next();
    }

    if (dbUser.aiQueryCount >= 3) {
      return res.status(403).json({
        error: "LIMIT_EXCEEDED",
        message: "You've used your 3 free AI solutions today. Upgrade to Pro for unlimited access.",
      });
    }

    // Allow request to proceed
    next();
  } catch (error) {
    console.error("[Plan Error]", error);
    return res.status(500).json({ error: "Limit check failed" });
  }
};
