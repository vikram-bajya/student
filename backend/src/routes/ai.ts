import { Router } from "express";
import { solveQuestion } from "../controllers/aiController";
import { authMiddleware } from "../middleware/authMiddleware";
import { planMiddleware } from "../middleware/planMiddleware";

const router = Router();

/**
 * Route: POST /api/ai/solve
 * Description: Trigger streaming AI explanation for a given question
 */
router.post(
  "/solve",
  authMiddleware, // Verify JWT
  planMiddleware, // Check if user has active Pro or is within 3/day Free limit
  solveQuestion
);

export default router;
