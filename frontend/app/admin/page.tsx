import { requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/lib/api";
import { 
  Users, 
  FileText, 
  CreditCard, 
  Database, 
  TrendingUp, 
  TrendingDown, 
  Activity 
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  const session = await requireAdmin();
  let stats = { totalUsers: 0, totalPapers: 0, totalQuestions: 0, proUsers: 0, todayRevenue: 0 };

  try {
    const token = (session as any).accessToken || "";
    const res = await getAdminStats(token);
    stats = res.data;
  } catch (error) {
    console.error("Admin stats fetch failed:", error);
  }

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Papers", value: stats.totalPapers, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Questions", value: stats.totalQuestions, icon: Database, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Pro Subscriptions", value: stats.proUsers, icon: CreditCard, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
             <Activity className="w-8 h-8 text-indigo-600" />
             Admin Console
          </h1>
          <p className="text-gray-500 font-medium tracking-tight">Platform health and business analytics.</p>
        </div>
        
        <div className="flex items-center gap-3">
           <Link href="/admin/papers">
              <Button variant="outline" className="font-bold border-gray-200">Manage Papers</Button>
           </Link>
           <Link href="/admin/users">
              <Button variant="outline" className="font-bold border-gray-200">Manage Users</Button>
           </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {statCards.map((s) => (
          <div key={s.label} className="p-6 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
             <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${s.bg} ${s.color}`}>
                   <s.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-green-600 font-bold text-xs">
                   <TrendingUp className="w-3 h-3" />
                   +12%
                </div>
             </div>
             <div className="text-2xl font-black text-gray-900 dark:text-white mb-1 uppercase tracking-tighter">
                {s.value.toLocaleString()}
             </div>
             <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
         <div className="lg:col-span-2 p-8 rounded-3xl bg-indigo-600 text-white shadow-2xl relative overflow-hidden">
            <TrendingUp className="w-32 h-32 absolute -bottom-4 -right-4 opacity-10" />
            <h3 className="text-xl font-bold mb-1 opacity-80">Today's Revenue</h3>
            <div className="text-5xl font-black mb-6 tracking-tighter">₹{stats.todayRevenue.toLocaleString()}</div>
            <div className="flex gap-4">
               <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                  <div className="text-[10px] font-black opacity-60 uppercase">CONVERSION RATE</div>
                  <div className="text-sm font-bold">4.2%</div>
               </div>
               <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
                  <div className="text-[10px] font-black opacity-60 uppercase">AVG ORDER VALUE</div>
                  <div className="text-sm font-bold">₹999</div>
               </div>
            </div>
         </div>

         <div className="p-8 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <h3 className="font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-widest text-sm">System Health</h3>
            <div className="space-y-6">
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Scraper Engine</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-black">ACTIVE</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Database Node</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-black">HEALTHY</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">AI API Quota</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black">78% LEFT</span>
               </div>
            </div>
            <Button variant="ghost" className="w-full mt-10 text-xs font-bold text-gray-400 border border-gray-100 hover:bg-gray-50 uppercase tracking-widest">
               Sync Database Checksums
            </Button>
         </div>
      </div>
    </div>
  );
}
