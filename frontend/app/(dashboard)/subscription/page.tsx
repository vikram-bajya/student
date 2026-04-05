"use client";

import { Check, Sparkles, X, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!session?.user) {
      toast.error("Please login to upgrade");
      return;
    }

    setLoading(true);
    try {
      // 1. Create order on backend
      const response = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const order = await response.json();

      if (!response.ok) throw new Error(order.error || "Failed to create order");

      // 2. Initialize Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: "INR",
        name: "PYQ Platform Pro",
        description: "Yearly Subscription",
        order_id: order.id,
        handler: async function (response: any) {
          // 3. Verify payment on backend
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          if (verifyRes.ok) {
            toast.success("Welcome to Pro! Plan active.");
            window.location.reload();
          } else {
            toast.error("Payment verification failed. Support contacted.");
          }
        },
        prefill: {
          name: session.user.name,
          email: session.user.email,
        },
        theme: { color: "#6366f1" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      name: "Free Member",
      price: "₹0",
      period: "Forever",
      buttonText: "Current Plan",
      featured: false,
      benefits: [
        { text: "Access 2008–2015 Papers", included: true },
        { text: "3 AI Solutions Per Day", included: true },
        { text: "Basic PDF Viewing", included: true },
        { text: "Latest Papers (2024)", included: false },
        { text: "Unlimited AI Explanations", included: false },
        { text: "Chapter-wise Filtering", included: false },
      ],
    },
    {
      name: "Pro Elite",
      price: "₹999",
      period: "/ Year",
      buttonText: "Go Elite Now",
      featured: true,
      benefits: [
        { text: "Full Paper Archive (2008–2024)", included: true },
        { text: "Unlimited AI Solutions", included: true },
        { text: "Downloadable HD PDFs", included: true },
        { text: "Latest Scrapes Access", included: true },
        { text: "Custom Mock Test Builder", included: true },
        { text: "Priority Support", included: true },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-white dark:bg-gray-950">
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      
      <div className="text-center mb-16 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 font-bold text-xs uppercase tracking-widest rounded-full border border-amber-100 dark:border-amber-900/50">
          <Sparkles className="w-3 h-3" />
          Limited Offer: Save 40%
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight">
          One Plan. <span className="text-indigo-600">Infinite Possibilities.</span>
        </h1>
        <p className="text-gray-500 font-medium max-w-2xl mx-auto text-lg leading-relaxed">
          Stop struggling with scattered papers. Get unified access to every previous question 
          with expert AI guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <Card 
            key={plan.name} 
            className={`relative rounded-3xl overflow-hidden transition-all duration-300 ${
              plan.featured 
                ? "border-2 border-indigo-600 shadow-2xl scale-105 z-10" 
                : "border border-gray-100 dark:border-gray-800"
            }`}
          >
            {plan.featured && (
              <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 text-[10px] font-black uppercase tracking-widest rounded-bl-xl">
                MOST POPULAR
              </div>
            )}
            
            <CardHeader className="p-8 text-center bg-gray-50/50 dark:bg-gray-900/40">
              <h3 className="text-xl font-bold uppercase tracking-widest text-gray-400 mb-2">{plan.name}</h3>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter">{plan.price}</span>
                <span className="text-gray-400 font-bold">{plan.period}</span>
              </div>
            </CardHeader>

            <CardContent className="p-8 space-y-5">
              {plan.benefits.map((benefit, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`p-1 rounded-full ${benefit.included ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-400" : "bg-gray-100 text-gray-400 dark:bg-gray-800"}`}>
                    {benefit.included ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  </div>
                  <span className={`text-sm font-semibold ${benefit.included ? "text-gray-700 dark:text-gray-200" : "text-gray-400 line-through"}`}>
                    {benefit.text}
                  </span>
                </div>
              ))}
            </CardContent>

            <CardFooter className="p-8 pt-0">
              <Button 
                onClick={plan.featured ? handleUpgrade : undefined}
                disabled={!plan.featured || loading}
                className={`w-full h-14 rounded-2xl text-lg font-black transition-all ${
                  plan.featured 
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl hover:scale-105 active:scale-95" 
                    : "bg-gray-100 text-gray-400 dark:bg-gray-800 cursor-not-allowed"
                }`}
              >
                {loading ? "Initializing..." : plan.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="mt-20 text-center">
        <div className="flex justify-center items-center gap-8 text-gray-300 opacity-40">
           <span className="font-bold">100% SECURE PAYMENTS</span>
           <span className="font-bold">RAZORPAY VERIFIED</span>
           <span className="font-bold">PCI-DSS COMPLIANT</span>
        </div>
      </div>
    </div>
  );
}
