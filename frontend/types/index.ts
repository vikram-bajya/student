export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: "USER" | "ADMIN";
  plan: "FREE" | "PRO";
  planExpiresAt?: string;
}

export interface ExamCategory {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

export interface Paper {
  id: string;
  title: string;
  year: number;
  subject: string;
  exam: ExamCategory;
  questionCount?: number;
  isVerified: boolean;
  fileUrl?: string;
  sourceUrl?: string;
}

export interface Question {
  id: string;
  paperId: string;
  questionNo: number;
  text: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  answer?: string;
  explanation?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface ApiError {
  error: string;
  code?: string;
}

export interface FilterOptions {
  exams: ExamCategory[];
  years: number[];
  subjects: string[];
}
