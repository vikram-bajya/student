import { requireAdmin } from "@/lib/auth";
import { getPapers } from "@/lib/api";
import { 
  CheckCircle, 
  FileBox, 
  MoreVertical, 
  Search, 
  Trash2, 
  AlertTriangle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default async function AdminPapersPage({ searchParams }: any) {
  const session = await requireAdmin();
  const token = (session as any).accessToken || "";
  
  let papersData = { data: [], total: 0 };
  try {
    // Re-use getPapers but for admin we might want unverified too
    // In a real app we'd have a specific admin API endpoint
    papersData = await getPapers({ ...searchParams, limit: 20 });
  } catch (error) {
    console.error("Failed to fetch admin papers:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
             <FileBox className="w-8 h-8 text-indigo-600" />
             Content Management
          </h1>
          <p className="text-gray-500 font-medium">Verify and curate the paper database.</p>
        </div>
        
        <div className="w-full md:w-64 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-10 h-11 rounded-xl" placeholder="Search by title..." />
        </div>
      </div>

      {/* Table-like View */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-4">Paper Details</th>
                <th className="px-6 py-4">Exam</th>
                <th className="px-6 py-4">Year</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {papersData.data.map((paper: any) => (
                <tr key={paper.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 dark:text-white truncate max-w-xs">{paper.title}</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase">{paper.subject}</div>
                  </td>
                  <td className="px-6 py-4">
                     <Badge variant="outline" className="text-[10px] font-black bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800">
                        {paper.exam.name}
                     </Badge>
                  </td>
                  <td className="px-6 py-4 font-bold text-sm text-gray-600 dark:text-gray-400">{paper.year}</td>
                  <td className="px-6 py-4">
                     {paper.isVerified ? (
                       <div className="flex items-center gap-1.5 text-green-600 text-xs font-black">
                          <CheckCircle className="w-3.5 h-3.5" />
                          VERIFIED
                       </div>
                     ) : (
                       <div className="flex items-center gap-1.5 text-amber-500 text-xs font-black">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          PENDING
                       </div>
                     )}
                  </td>
                  <td className="px-6 py-4 text-right">
                     <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50">
                           <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50">
                           <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                           <MoreVertical className="w-4 h-4" />
                        </Button>
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
