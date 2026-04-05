import { Router } from "express";
import { getAllPapers, getPaperById, getFilters } from "../controllers/paperController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

/**
 * Route: GET /api/papers
 * Description: Get all verified papers with pagination and filters
 */
router.get("/", getAllPapers);

/**
 * Route: GET /api/papers/filters
 * Description: Get all distinct filter options for the search UI
 */
router.get("/filters", getFilters);

/**
 * Route: GET /api/papers/:id
 * Description: Get a single paper by ID, with optional auth for plan checks
 */
router.get("/:id", (req, res, next) => {
  // Optional auth: try to verify token to check for PRO status,
  // but continue even if no token for public access (limited view)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authMiddleware(req, res, next);
  }
  next();
}, getPaperById);

export default router;
