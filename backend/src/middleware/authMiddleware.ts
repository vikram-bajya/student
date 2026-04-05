import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Define the structure of our Auth User
export interface AuthUser {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  plan: "FREE" | "PRO";
  planExpiresAt: string | null;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Middleware to verify JWT authentication
 */
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.NEXTAUTH_SECRET) {
      console.error("[Auth Error] NEXTAUTH_SECRET is not defined");
      return res.status(500).json({ error: "Server configuration error" });
    }

    // Verify token using the same secret as NextAuth
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET) as any;

    if (!decoded) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    // Attach user information to the request
    req.user = {
      id: decoded.id || decoded.sub,
      email: decoded.email,
      role: decoded.role || "USER",
      plan: decoded.plan || "FREE",
      planExpiresAt: decoded.planExpiresAt || null,
    };

    next();
  } catch (error) {
    console.error("[Auth Error]", error);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
