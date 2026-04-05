import { getFilters } from "@/lib/api";
import Link from "next/link";
import { 
  BookOpen, 
  ChevronRight, 
  ClipboardCheck, 
  GraduationCap, 
  Search, 
  Sparkles, 
  TrendingUp 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function ExamsPage() {
  let exams: any[] = [];
  try {
    const filters = await getFilters();
    exams = filters.exams || [];
  } catch (error) {
    console.error("Failed to fetch exams:", error);
  }

  const features = [
    { label: "Full PYQ Access", icon: BookOpen },
    { label: "AI Explanations", icon: Sparkles },
    { label: "Topic Analytics", icon: TrendingUp },
    { label: "Verified Data", icon: ClipboardCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Search Header */}
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
          Exam <span className="text-indigo-600">Categories</span>
        </h1>
        <p className="text-gray-500 font-medium max-w-xl mx-auto text-lg leading-relaxed">
          Select your target competitive examination to view available question papers 
          and AI-powered solutions.
        </p>
        
        <div className="max-w-md mx-auto relative pt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input 
            className="pl-12 h-14 rounded-2xl bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-sm focus:ring-2 focus:ring-indigo-500 transition-all"
            placeholder="Search exams (e.g. NEET, UPSC...)"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-10">
          <div className="p-8 rounded-3xl bg-indigo-600 text-white shadow-2xl relative overflow-hidden group">
            <GraduationCap className="w-16 h-16 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-125 transition-transform" />
            <h3 className="text-2xl font-bold mb-4 leading-tight">Master Your Target Exam</h3>
            <p className="text-indigo-100 text-sm font-medium mb-8 leading-relaxed">
              Unlock chapter-wise insights and 15+ years of sorted papers for every category.
            </p>
            <div className="space-y-4">
              {features.map((f) => (
                <div key={f.label} className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-indigo-200">
                  <f.icon className="w-4 h-4" />
                  {f.label}
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
             <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request an Exam</h4>
             <p className="text-xs text-gray-500 font-medium mb-4">Don't see your exam here? Tell us, and we'll add it in the next scrape.</p>
             <Button variant="outline" className="w-full text-indigo-600 text-xs font-bold border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all">
                Send Request
             </Button>
          </div>
        </div>

        {/* Exams Grid */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {exams.map((exam) => (
            <Link key={exam.id} href={`/papers?exam=${exam.slug}`}>
              <Card className="p-6 h-full flex flex-col justify-between hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/10 transition-all group cursor-pointer border-gray-100 dark:border-gray-800 dark:bg-gray-900 shadow-sm hover:shadow-xl">
                <div className="flex items-start justify-between">
                   <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                      {exam.logoUrl ? (
                        <img src={exam.logoUrl} alt={exam.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-xl font-black text-indigo-600">{exam.name[0]}</span>
                      )}
                   </div>
                   <div className="p-2 rounded-full bg-gray-50 dark:bg-gray-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                   </div>
                </div>
                
                <div className="mt-8">
                   <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-indigo-600 transition-colors">
                      {exam.name}
                   </h3>
                   <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-400 tracking-tighter flex items-center gap-1 uppercase">
                         <BookOpen className="w-3 h-3" />
                         45+ Papers Available
                      </span>
                   </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}

// Internal Card Component for reuse if needed (keeping separate for simplicity in one file)
function Card({ children, className }: any) {
  return (
    <div className={`rounded-3xl border ${className}`}>
      {children}
    </div>
  );
}
