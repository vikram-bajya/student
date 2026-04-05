import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle, GraduationCap, ShieldCheck, Sparkles, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPapers, getFilters } from "@/lib/api";
import PaperCard from "@/components/PaperCard";

export default async function LandingPage() {
  // Fetch initial data for the landing page
  let recentPapers = [];
  let filters = { exams: [] };

  try {
    const [papersRes, filtersRes] = await Promise.all([
      getPapers({ limit: 6 }),
      getFilters(),
    ]);
    recentPapers = papersRes.data || [];
    filters = filtersRes || { exams: [] };
  } catch (error) {
    console.error("Failed to fetch landing page data:", error);
  }

  const stats = [
    { label: "Questions Served", value: "50,000+", icon: BookOpen },
    { label: "Active Aspirants", value: "10,000+", icon: Users },
    { label: "Exam Categories", value: "12+", icon: GraduationCap },
    { label: "Success Rate", value: "94%", icon: TrendingUp },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <header className="relative bg-white dark:bg-gray-950 overflow-hidden py-16 sm:py-24 lg:py-32 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6 border border-indigo-100 dark:border-indigo-800 animate-pulse">
              <Sparkles className="w-3 h-3" />
              <span>AI-Powered Success Engine</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-6">
              Master Your Exams with <br />
              <span className="text-indigo-600 dark:text-indigo-400">Targeted PYQs</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-500 dark:text-gray-400 mb-10 leading-relaxed font-medium">
              Access 2008–2024 UPSC, SSC, NEET, and JEE papers with high-fidelity 
              AI explanations in simple Hindi-English.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/papers">
                <Button size="lg" className="h-14 px-8 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95 group">
                  Browse Papers
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/subscription">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg font-bold border-2 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 shadow-lg">
                   Elevate to Pro — ₹999/yr
                </Button>
              </Link>
            </div>
            
            <div className="mt-12 flex justify-center items-center gap-8 text-gray-400 dark:text-gray-600 grayscale opacity-70">
              {/* Fake Partners / Logos */}
              <span className="font-bold text-xl tracking-tighter">UPSC EXAM</span>
              <span className="font-bold text-xl tracking-tighter">NTA SSC</span>
              <span className="font-bold text-xl tracking-tighter">JEE ADVANCED</span>
              <span className="font-bold text-xl tracking-tighter">IBPS PO</span>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <section className="bg-indigo-50/50 dark:bg-indigo-950/10 py-12 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex p-3 rounded-xl bg-white dark:bg-gray-900 border border-indigo-100 dark:border-indigo-800 shadow-sm mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white mb-1 tracking-tight">{stat.value}</div>
                <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Exams Section */}
      <section className="py-24 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Explore Exam Categories
              </h2>
              <p className="text-gray-500 font-medium">Pick your target and start solving today.</p>
            </div>
            <Link href="/exams" className="text-indigo-600 font-bold hover:underline hidden sm:block">
              All categories →
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filters.exams.map((exam: any) => (
              <Link key={exam.id} href={`/papers?exam=${exam.slug}`}>
                <div className="p-6 rounded-2xl border-2 border-gray-100 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all hover:bg-indigo-50/10 cursor-pointer group">
                  <div className="w-12 h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:border-indigo-300">
                    <CheckCircle className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{exam.name}</h3>
                  <p className="text-sm text-gray-500 font-medium tracking-tight">Available Papers →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Papers Section */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl text-center">
              Newly Scraped Papers
            </h2>
            <div className="w-24 h-1.5 bg-indigo-600 mx-auto rounded-full" />
            <p className="text-gray-500 text-lg font-medium max-w-xl mx-auto">
              Our automated system fetches the latest papers directly from official government portals weekly.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentPapers.map((paper: any) => (
              <PaperCard key={paper.id} {...paper} />
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link href="/papers">
              <Button variant="outline" size="lg" className="rounded-full px-12 border-2 text-indigo-600 font-bold hover:bg-indigo-600 hover:text-white border-indigo-600 transition-all">
                Access Full Archive
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="py-20 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-950">
        <div className="p-4 rounded-full bg-green-50 dark:bg-green-900/20 mb-6">
          <ShieldCheck className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Authenticated Source Verification</h2>
        <p className="text-gray-500 max-w-md mx-auto px-4">
          All our papers are cross-checked with official NTA, UPSC and SSC database checksums to ensure 100% accuracy.
        </p>
      </section>
    </div>
  );
}
