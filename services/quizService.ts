// Quiz Service - Queez Learning Platform
// Handles quiz operations

import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-4f5152ab`;

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : `Bearer ${publicAnonKey}`
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  
  if (!data.success) {
    throw new Error(data.message || 'Operation failed');
  }
  
  return data;
}

// =============================================
// TYPES
// =============================================

export interface Quiz {
  id: string;
  course_id: string;
  teacher_id: string;
  title: string;
  description: string;
  time_limit: number;
  total_questions: number;
  is_active: boolean;
  created_at: string;
  course_title?: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  points: number;
  order_number: number;
}

export interface QuizWithQuestions {
  quiz: Quiz;
  questions: QuizQuestion[];
}

export interface QuizSubmission {
  id: string;
  quiz_id: string;
  student_id: string;
  score: number;
  total_points: number;
  answers: Record<string, string>;
  submitted_at: string;
}

export interface CreateQuizData {
  course_id: string;
  title: string;
  description: string;
  time_limit: number;
  questions: Array<{
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_answer: string;
    points?: number;
  }>;
}

export interface SubmitQuizData {
  quiz_id: string;
  answers: Record<string, string>;
}

export interface SubmitQuizResult {
  submission: QuizSubmission;
  score: number;
  earnedPoints: number;
  correctCount: number;
  totalQuestions: number;
}

// =============================================
// STUDENT QUIZ FUNCTIONS
// =============================================

export async function getStudentQuizzes(): Promise<Quiz[]> {
  const response = await fetch(`${API_BASE_URL}/student/quizzes`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: Quiz[] }>(response);
  return result.data;
}

export async function getQuiz(quizId: string): Promise<QuizWithQuestions> {
  const response = await fetch(`${API_BASE_URL}/student/quiz/${quizId}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: QuizWithQuestions }>(response);
  return result.data;
}

export async function submitQuiz(data: SubmitQuizData): Promise<SubmitQuizResult> {
  const response = await fetch(`${API_BASE_URL}/student/submit-quiz`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  const result = await handleResponse<{ data: SubmitQuizResult }>(response);
  return result.data;
}

// =============================================
// TEACHER QUIZ FUNCTIONS
// =============================================

export async function createQuiz(data: CreateQuizData): Promise<Quiz> {
  const response = await fetch(`${API_BASE_URL}/teacher/create-quiz`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  const result = await handleResponse<{ data: Quiz }>(response);
  return result.data;
}

export async function getTeacherQuizzes(): Promise<Quiz[]> {
  const response = await fetch(`${API_BASE_URL}/teacher/dashboard-stats`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: { quizzes: Quiz[] } }>(response);
  return result.data.quizzes;
}
