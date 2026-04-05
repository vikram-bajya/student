import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { paginate, sanitizeString, validateRequiredFields } from "../utils/helpers";

/**
 * Get overall platform statistics for the admin dashboard
 */
export const getStats = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalUsers, totalPapers, totalQuestions, proUsers, todayRevenue] = await Promise.all([
      prisma.user.count(),
      prisma.paper.count(),
      prisma.question.count(),
      prisma.user.count({ where: { plan: "PRO" } }),
      prisma.payment.aggregate({
        where: { status: "SUCCESS", createdAt: { gte: today } },
        _sum: { amount: true },
      }),
    ]);

    res.json({
      data: {
        totalUsers,
        totalPapers,
        totalQuestions,
        proUsers,
        todayRevenue: todayRevenue._sum.amount || 0,
      },
    });
  } catch (error) {
    console.error("[Admin Controller] Error in getStats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

/**
 * List all papers for administration
 */
export const getAllPapers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;

    const { skip, take } = paginate(page, limit);

    const where: any = {};
    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }

    const [papers, total] = await Promise.all([
      prisma.paper.findMany({
        where,
        skip,
        take,
        include: {
          exam: true,
          _count: { select: { questions: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.paper.count({ where }),
    ]);

    res.json({
      data: papers,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (error) {
    console.error("[Admin Controller] Error in getAllPapers:", error);
    res.status(500).json({ error: "Failed to fetch papers" });
  }
};

/**
 * Verify or modify paper details
 */
export const updatePaper = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, isVerified } = req.body;

    const paper = await prisma.paper.update({
      where: { id },
      data: {
        title: title ? sanitizeString(title) : undefined,
        isVerified: typeof isVerified === "boolean" ? isVerified : undefined,
      },
    });

    res.json({ data: paper, message: "Paper updated successfully" });
  } catch (error) {
    console.error("[Admin Controller] Error in updatePaper:", error);
    res.status(500).json({ error: "Failed to update paper" });
  }
};

/**
 * Delete a paper and all associated questions
 */
export const deletePaper = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { confirm } = req.body;

    if (!confirm) {
      return res.status(400).json({ error: "Confirmation required to delete paper" });
    }

    await prisma.paper.delete({ where: { id } });
    res.json({ message: "Paper and questions deleted successfully" });
  } catch (error) {
    console.error("[Admin Controller] Error in deletePaper:", error);
    res.status(500).json({ error: "Failed to delete paper" });
  }
};

/**
 * List users for administration
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;

    const { skip, take } = paginate(page, limit);

    const where: any = {};
    if (search) {
      where.email = { contains: search, mode: "insensitive" };
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          plan: true,
          createdAt: true,
          aiQueryCount: true,
          planExpiresAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      data: users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (error) {
    console.error("[Admin Controller] Error in getAllUsers:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

/**
 * Manually update a user's subscription plan
 */
export const updateUserPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { plan, durationDays } = req.body;

    if (plan !== "FREE" && plan !== "PRO") {
      return res.status(400).json({ error: "Invalid plan type" });
    }

    let planExpiresAt = null;
    if (plan === "PRO") {
      const date = new Date();
      date.setDate(date.getDate() + (durationDays || 30));
      planExpiresAt = date;
    }

    const user = await prisma.user.update({
      where: { id },
      data: { plan, planExpiresAt },
    });

    res.json({ data: user, message: `User plan updated to ${plan}` });
  } catch (error) {
    console.error("[Admin Controller] Error in updateUserPlan:", error);
    res.status(500).json({ error: "Failed to update user plan" });
  }
};
