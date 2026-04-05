"use client";

import { X } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface ExamFilterProps {
  exams: { id: string; name: string; slug: string }[];
  years: number[];
  subjects: string[];
  selected: {
    exam?: string;
    year?: number;
    subject?: string;
  };
}

export default function ExamFilter({
  exams,
  years,
  subjects,
  selected,
}: ExamFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleFilterChange = (key: string, value: string | undefined) => {
    // If "all" is selected, set to undefined
    const newValue = value === "all" ? undefined : value;
    
    const params = new URLSearchParams();
    
    // Maintain other selected values
    const newSelected = {
      ...selected,
      [key]: key === "year" && newValue ? parseInt(newValue) : newValue,
    };
    
    if (newSelected.exam) params.set("exam", newSelected.exam);
    if (newSelected.year) params.set("year", newSelected.year.toString());
    if (newSelected.subject) params.set("subject", newSelected.subject);
    
    router.push(`${pathname}?${params.toString()}`);
  };

  const hasFilters = !!(selected.exam || selected.year || selected.subject);

  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg">
      <div className="flex flex-col md:flex-row items-end gap-3">
        {/* Exam Select */}
        <div className="w-full md:w-64 space-y-1.5">
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase ml-1">
            Exam Category
          </label>
          <Select
            value={selected.exam || "all"}
            onValueChange={(v) => handleFilterChange("exam", v)}
          >
            <SelectTrigger className="w-full h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700">
              <SelectValue placeholder="All Exams" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Exams</SelectItem>
              {exams.map((exam) => (
                <SelectItem key={exam.id} value={exam.slug}>
                  {exam.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Year Select */}
        <div className="w-full md:w-40 space-y-1.5">
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase ml-1">
            Exam Year
          </label>
          <Select
            value={selected.year?.toString() || "all"}
            onValueChange={(v) => handleFilterChange("year", v)}
          >
            <SelectTrigger className="w-full h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700">
              <SelectValue placeholder="All Years" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {years
                .sort((a, b) => b - a)
                .map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Subject Select */}
        <div className="w-full md:w-64 space-y-1.5">
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase ml-1">
            Subject
          </label>
          <Select
            value={selected.subject || "all"}
            onValueChange={(v) => handleFilterChange("subject", v)}
          >
            <SelectTrigger className="w-full h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects
                .sort((a, b) => a.localeCompare(b))
                .map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters Button */}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(pathname)}
            className="md:mb-1 gap-2 text-gray-500 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
