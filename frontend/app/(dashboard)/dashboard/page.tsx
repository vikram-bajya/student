import { auth, requireAuth } from "@/lib/auth";
import { getPapers } from "@/lib/api";
import SubscriptionBanner from "@/components/SubscriptionBanner";
import PaperCard from "@/components/PaperCard";
import { BookOpen, Calendar, Clock, LayoutDashboard, Target } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await requireAuth();
  const user = session?.user as any || {};
  
  // Fetch some papers the user might be interested in (or recent ones)
  let recommendedPapers = [];
  try {
    const res = await getPapers({ limit: 4 });
    recommendedPapers = res.data;
  } catch (err) {
    console.error("Dashboard data fetch failed:", err);
  }

  // Calculate days left for Pro plan if applicable
  let daysLeft = 0;
  if (user?.plan === "PRO" && user?.planExpiresAt) {
    const expiry = new Date(user.planExpiresAt);
    const today = new Date();
    daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header & Plan Status */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-indigo-600" />
            Welcome, {user.name?.split(' ')[0] || 'Aspirant'}
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">
            Track your progress and master your target exams.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end text-right">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">CURRENT PLAN</span>
            <span className={`text-lg font-black ${user.plan === 'PRO' ? 'text-amber-500' : 'text-gray-500'}`}>
              {user.plan} {user.plan === 'PRO' ? 'ELITE' : 'MEMBER'}
            </span>
          </div>
          <Link href="/subscription">
            <Button className="bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg">
               Manage Subscription
            </Button>
          </Link>
        </div>
      </div>

      {/* Dynamic Banner */}
      <div className="mb-12">
        <SubscriptionBanner plan={user.plan} daysLeft={daysLeft} />
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column: Stats & Recent Activity */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
             <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center text-center">
                <Target className="w-8 h-8 text-indigo-600 mb-2" />
                <div className="text-2xl font-black text-gray-900 dark:text-white">124</div>
                <div className="text-xs font-bold text-gray-400 uppercase">SOLVED QUESTIONS</div>
             </div>
             <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center text-center">
                <BookOpen className="w-8 h-8 text-green-600 mb-2" />
                <div className="text-2xl font-black text-gray-900 dark:text-white">12</div>
                <div className="text-xs font-bold text-gray-400 uppercase">PAPERS ACCESSED</div>
             </div>
             <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center text-center">
                <Clock className="w-8 h-8 text-amber-600 mb-2" />
                <div className="text-2xl font-black text-gray-900 dark:text-white">45h</div>
                <div className="text-xs font-bold text-gray-400 uppercase">STUDY TIME</div>
             </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Recommended for You
              </h2>
              <Link href="/papers" className="text-sm font-bold text-indigo-600 hover:underline">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recommendedPapers.map((paper: any) => (
                <PaperCard key={paper.id} {...paper} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Mini Calendar / Reminders / Sidebar */}
        <div className="space-y-10">
          <div className="p-6 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/50">
            <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-300 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Upcoming Exams
            </h3>
            <ul className="space-y-4">
              <li className="flex justify-between items-center text-sm">
                <span className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-tighter">NEET 2024</span>
                <span className="text-gray-500">May 5th</span>
              </li>
              <li className="flex justify-between items-center text-sm">
                <span className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-tighter">JEE ADVANCED</span>
                <span className="text-gray-500">May 26th</span>
              </li>
              <li className="flex justify-between items-center text-sm">
                <span className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-tighter">UPSC PRELIMS</span>
                <span className="text-gray-500">June 16th</span>
              </li>
            </ul>
            <Button variant="ghost" className="w-full mt-6 text-indigo-600 font-bold border border-indigo-200 hover:bg-indigo-600 hover:text-white transition-all">
              View Syllabus Tracker
            </Button>
          </div>

          <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
             <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Preparation Tips</h3>
             <p className="text-sm text-gray-500 leading-relaxed mb-4">
               Focus on chemistry high-weightage topics like General Organic Chemistry and Coordination Compounds this week. 
             </p>
             <div className="flex gap-2">
                <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-bold text-gray-500 underline">CHEMISTRY</span>
                <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-bold text-gray-500 underline">DROPPERS</span>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
