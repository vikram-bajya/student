import { auth } from "@/lib/auth";
import { getPaperById } from "@/lib/api";
import AiChatBox from "@/components/AiChatBox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Download, 
  FileText, 
  HelpingHand, 
  Lock, 
  MoreVertical, 
  Share2, 
  Sparkles 
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

interface PaperDetailPageProps {
  params: { id: string };
}

export default async function PaperDetailPage({ params }: PaperDetailPageProps) {
  const { id } = params;
  const session = await auth();
  const user = session?.user as any;
  
  let paperData: any = null;
  try {
    const token = (session as any)?.accessToken || "";
    paperData = await getPaperById(id, token);
  } catch (err) {
    console.error("Paper detail fetch failed:", err);
    notFound();
  }

  if (!paperData) notFound();

  const { title, year, subject, exam, questions, locked, remaining, fileUrl } = paperData;

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen">
      {/* Sticky Header */}
      <div className="sticky top-16 z-40 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/papers">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate text-gray-900 dark:text-white">
                {title}
              </h1>
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase">
                <span className="text-indigo-600">{exam.name}</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full" />
                <span>{year}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:flex border-gray-200 dark:border-gray-800">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
            {fileUrl && (
              <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="bg-gray-900 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold">
                  <Download className="w-4 h-4 mr-2" /> PDF
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Questions List */}
        <div className="space-y-12">
          {questions.map((q: any, index: number) => (
            <div key={q.id} className="group relative">
              {/* Question Number Badge */}
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0 w-10 h-10 mt-1 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-center font-black text-indigo-600 shadow-sm">
                  {q.questionNo}
                </div>
                
                <div className="flex-1 space-y-6">
                  <div className="text-lg font-medium text-gray-800 dark:text-gray-200 leading-relaxed font-serif">
                    {q.text}
                  </div>
                  
                  {/* Options Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
                    {['A', 'B', 'C', 'D'].map((opt) => {
                      const optKey = `option${opt}`;
                      if (!q[optKey]) return null;
                      return (
                        <div key={opt} className="flex items-center p-3 px-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/40 hover:border-indigo-200 hover:bg-indigo-50/20 transition-all cursor-pointer">
                          <span className="w-7 h-7 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-xs font-bold text-gray-500 mr-3">
                            {opt}
                          </span>
                          <span className="text-sm font-medium">{q[optKey]}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Integration */}
                  <div className="pt-2">
                    <AiChatBox 
                      question={q.text}
                      subject={subject}
                      year={year}
                      exam={exam.name}
                      paperId={id}
                    />
                  </div>
                </div>
              </div>
              
              {/* Divider */}
              <div className="mt-12 h-px bg-gray-100 dark:bg-gray-800/60 w-full" />
            </div>
          ))}
        </div>

        {/* Locked Placeholder for Free Users */}
        {locked && (
          <div className="mt-12 p-12 text-center flex flex-col items-center justify-center bg-gray-50/50 dark:bg-indigo-950/10 rounded-3xl border-2 border-dashed border-indigo-100 dark:border-indigo-900/50">
            <div className="p-5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 mb-6">
              <Lock className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              {remaining} Questions Locked
            </h2>
            <p className="text-gray-500 font-medium max-w-md mx-auto mb-8 text-lg">
              You're currently on the <span className="font-bold underline">FREE PLAN</span>. 
              Upgrade to Pro to unlock the full archive and solve every question with premium AI explanations.
            </p>
            <Link href="/subscription">
              <Button size="lg" className="px-12 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 font-black shadow-xl transition-all hover:scale-105 active:scale-95 group">
                <Sparkles className="w-5 h-5 mr-2" />
                UNLOCK ALL PAPERS NOW
              </Button>
            </Link>
            <p className="mt-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
              Join 10,000+ Success-driven Aspirants
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
