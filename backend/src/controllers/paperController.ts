import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { paginate, sanitizeString } from "../utils/helpers";

/**
 * Get all papers with filters and pagination
 */
export const getAllPapers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const examSlug = req.query.exam as string;
    const year = parseInt(req.query.year as string);
    const subject = req.query.subject as string;

    const { skip, take } = paginate(page, limit);

    // Build the "where" clause
    const where: any = {
      isVerified: true, // Only show verified papers in public/student view
    };

    if (examSlug) {
      where.exam = { slug: examSlug };
    }
    if (year) {
      where.year = year;
    }
    if (subject) {
      where.subject = { contains: subject, mode: "insensitive" };
    }

    const [papers, total] = await Promise.all([
      prisma.paper.findMany({
        where,
        skip,
        take,
        include: {
          exam: {
            select: { name: true, slug: true, logoUrl: true },
          },
          _count: {
            select: { questions: true },
          },
        },
        orderBy: { year: "desc" },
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
    console.error("[Paper Controller] Error in getAllPapers:", error);
    res.status(500).json({ error: "Failed to fetch papers" });
  }
};

/**
 * Get single paper by ID with question limiting based on plan
 */
export const getPaperById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user; // If authenticated, user is attached by authMiddleware

    const paper = await prisma.paper.findUnique({
      where: { id },
      include: {
        exam: true,
        questions: {
          orderBy: { questionNo: "asc" },
        },
      },
    });

    if (!paper) {
      return res.status(404).json({ error: "Paper not found" });
    }

    // Plan-based logic for questions
    // FREE users get first 3 questions, PRO users get all
    const isPro = user?.plan === "PRO";
    const locked = !isPro;
    const questions = isPro ? paper.questions : paper.questions.slice(0, 3);

    res.json({
      data: {
        ...paper,
        questions,
        locked,
        remaining: locked ? paper.questions.length - 3 : 0,
      },
    });
  } catch (error) {
    console.error("[Paper Controller] Error in getPaperById:", error);
    res.status(500).json({ error: "Failed to fetch paper" });
  }
};

/**
 * Get distinct filter options (exams, years, subjects)
 */
export const getFilters = async (req: Request, res: Response) => {
  try {
    const [exams, yearsObj, subjectsObj] = await Promise.all([
      prisma.examCategory.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      }),
      prisma.paper.findMany({
        where: { isVerified: true },
        select: { year: true },
        distinct: ["year"],
        orderBy: { year: "desc" },
      }),
      prisma.paper.findMany({
        where: { isVerified: true },
        select: { subject: true },
        distinct: ["subject"],
        orderBy: { subject: "asc" },
      }),
    ]);

    res.json({
      data: {
        exams,
        years: yearsObj.map((y) => y.year),
        subjects: subjectsObj.map((s) => s.subject),
      },
    });
  } catch (error) {
    console.error("[Paper Controller] Error in getFilters:", error);
    res.status(500).json({ error: "Failed to fetch filters" });
  }
};
