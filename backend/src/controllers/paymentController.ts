import { Request, Response } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { prisma } from "../lib/prisma";

// Initialize Razorpay client
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "",
});

/**
 * Controller: createOrder
 * Creates a new Razorpay order for the Pro subscription
 */
export const createOrder = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Authentication required" });

    const AMOUNT = 999 * 100; // ₹999 in paise

    const options = {
      amount: AMOUNT,
      currency: "INR",
      receipt: `receipt_user_${user.id}_${Date.now()}`,
      notes: {
        userId: user.id,
        plan: "PRO_SUB_ANNUAL",
      }
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error: any) {
    console.error("[Payment Controller] Order Create Error:", error);
    res.status(500).json({ error: "Failed to create payment order" });
  }
};

/**
 * Controller: verifyPayment
 * Verifies the Razorpay signature and upgrades the user
 */
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const user = req.user;

    if (!user) return res.status(401).json({ error: "Authentication required" });

    // 1. Reconstruct signature for verification
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(body.toString())
      .digest("hex");

    const isSignatureValid = expectedSignature === razorpay_signature;

    if (!isSignatureValid) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    // 2. Update user to PRO
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // 1 year access

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          plan: "PRO",
          planExpiresAt: expiryDate,
        },
      }),
      prisma.payment.create({
        data: {
          userId: user.id,
          amount: 999,
          status: "SUCCESS",
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          plan: "PRO",
          planDuration: 12, // 12 months
        }
      })
    ]);

    res.json({ message: "Subscription activated successfully", plan: "PRO" });
  } catch (error: any) {
    console.error("[Payment Controller] Verify Error:", error);
    res.status(500).json({ error: "Payment verification failed" });
  }
};
