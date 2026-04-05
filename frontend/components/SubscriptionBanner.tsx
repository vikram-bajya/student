"use client";

import Link from "next/link";
import { Sparkles, Zap, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SubscriptionBannerProps {
  plan: "FREE" | "PRO";
  daysLeft?: number;
}

export default function SubscriptionBanner({
  plan,
  daysLeft = 0,
}: SubscriptionBannerProps) {
  // 1. If currently a FREE user, show a call-to-action banner
  if (plan === "FREE") {
    return (
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white shadow-xl">
        {/* Background Sparkles/Icons */}
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24 rotate-12" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <Zap className="w-3 h-3 fill-amber-400 text-amber-400" />
              Limited Access
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Unlock Unlimited Success
            </h2>
            <p className="text-indigo-100 max-w-md text-sm sm:text-base font-medium">
              Upgrade to Pro for unlimited AI solutions, download-ready papers, and exclusive chapter-wise filtering.
            </p>
          </div>

          <div className="flex-shrink-0">
            <Link href="/subscription">
              <Button 
                size="lg" 
                className="bg-white text-indigo-700 hover:bg-gray-100 font-bold px-8 shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                Upgrade Now — ₹999/mo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. If a PRO user with less than 7 days remaining, show an expiration warning
  if (plan === "PRO" && daysLeft < 7 && daysLeft > 0) {
    return (
      <div className="flex items-center justify-between p-4 px-6 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 animate-pulse" />
          <span className="text-sm font-medium">
            Your Pro plan expires in <strong>{daysLeft} days</strong>. Renew now to maintain unlimited access.
          </span>
        </div>
        <Link href="/subscription">
          <span className="text-sm font-bold underline hover:no-underline cursor-pointer">
            Renew subscription →
          </span>
        </Link>
      </div>
    );
  }

  // 3. Otherwise (PRO user with > 7 days), don't show anything
  return null;
}
