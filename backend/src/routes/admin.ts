import { Router, Request, Response, NextFunction } from "express";
import { 
  getStats, 
  getAllPapers, 
  updatePaper, 
  deletePaper, 
  getAllUsers, 
  updateUserPlan 
} from "../controllers/adminController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

/**
 * Local middleware to ensure user is an ADMIN
 * Must be used after authMiddleware
 */
const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ error: "Access denied: Admin only" });
  }
  next();
};

// Protect all admin routes with auth and admin role check
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * Route: GET /api/admin/stats
 * Description: Get dashboard analytics and platform stats
 */
router.get("/stats", getStats);

/**
 * Route: GET /api/admin/papers
 * Description: Get all papers with full details for management
 */
router.get("/papers", getAllPapers);

/**
 * Route: PATCH /api/admin/papers/:id
 * Description: Update paper metadata (title, verification status)
 */
router.patch("/papers/:id", updatePaper);

/**
 * Route: DELETE /api/admin/papers/:id
 * Description: Permanently delete a paper and its questions
 */
router.delete("/papers/:id", deletePaper);

/**
 * Route: GET /api/admin/users
 * Description: List platform users with filter/pagination
 */
router.get("/users", getAllUsers);

/**
 * Route: PATCH /api/admin/users/:id/plan
 * Description: Manually upgrade/downgrade a user's subscription
 */
router.patch("/users/:id/plan", updateUserPlan);

export default router;
