import { getPapers, getFilters } from "@/lib/api";
import { PaginatedResponse, Paper, FilterOptions } from "@/types";
import ExamFilter from "@/components/ExamFilter";
import PaperCard from "@/components/PaperCard";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface PapersPageProps {
  searchParams: {
    exam?: string;
    year?: string;
    subject?: string;
    page?: string;
  };
}

export default async function PapersPage({ searchParams }: PapersPageProps) {
  const { exam, year, subject, page } = searchParams;
  
  // Fetch papers and filter options in parallel
  let papersData: PaginatedResponse<Paper> = { data: [], total: 0, totalPages: 1, page: 1, limit: 12 };
  let filterOptions: FilterOptions = { exams: [], years: [], subjects: [] };

  try {
    const [papersRes, filtersRes] = await Promise.all([
      getPapers({ 
        exam, 
        year, 
        subject, 
        page: page || "1",
        limit: "12" 
      }),
      getFilters()
    ]);
    papersData = papersRes;
    filterOptions = filtersRes;
  } catch (error) {
    console.error("Failed to fetch papers:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="space-y-1">
          <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-2">
            <Search className="w-3 h-3" />
            Archive Explorer
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Browse Previous Papers
          </h1>
          <p className="text-gray-500 font-medium">
            Search from over {papersData.total || '1,000'} verified examination papers.
          </p>
        </div>
        
        {/* Simple count view */}
        <div className="hidden lg:flex items-center gap-2 text-sm font-bold text-gray-400 bg-gray-50 dark:bg-gray-900 px-4 py-2 rounded-full border border-gray-100 dark:border-gray-800">
           <SlidersHorizontal className="w-4 h-4" />
           {papersData.total} RESULTS FOUND
        </div>
      </div>

      <div className="mb-10">
        <ExamFilter 
          exams={filterOptions.exams}
          years={filterOptions.years}
          subjects={filterOptions.subjects}
          selected={{
            exam,
            year: year ? parseInt(year) : undefined,
            subject
          }}
        />
      </div>

      {papersData.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {papersData.data.map((paper: any) => (
            <PaperCard key={paper.id} {...paper} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center flex flex-col items-center justify-center space-y-4 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl bg-gray-50/50 dark:bg-gray-900/10">
          <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-400">
             <Search className="w-12 h-12" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">No papers found</h3>
          <p className="text-gray-500 max-w-sm font-medium">Try adjusting your filters or search keywords to find what you're looking for.</p>
          <Button variant="outline" className="mt-4 border-indigo-200 text-indigo-600 font-bold hover:bg-indigo-600 hover:text-white">
            Reset All Filters
          </Button>
        </div>
      )}

      {/* Basic Pagination */}
      {papersData.totalPages > 1 && (
        <div className="mt-16 flex justify-center gap-2">
          {Array.from({ length: papersData.totalPages }).map((_, i) => (
            <Link 
              key={i} 
              href={`/papers?page=${i + 1}${exam ? `&exam=${exam}` : ''}${year ? `&year=${year}` : ''}${subject ? `&subject=${subject}` : ''}`}
            >
              <Button 
                variant={parseInt(page || "1") === i + 1 ? "default" : "outline"}
                className={`w-10 h-10 p-0 font-bold ${parseInt(page || "1") === i + 1 ? 'bg-indigo-600 shadow-lg' : 'hover:border-indigo-600'}`}
              >
                {i + 1}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
