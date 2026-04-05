import { Router } from "express";
import { createOrder, verifyPayment } from "../controllers/paymentController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

// All payment routes are protected by authMiddleware
router.use(authMiddleware);

/**
 * Route: POST /api/payments/create
 * Description: Initiate a subscription order
 */
router.post("/create", createOrder);

/**
 * Route: POST /api/payments/verify
 * Description: Verify payment signature and upgrade user
 */
router.post("/verify", verifyPayment);

export default router;
