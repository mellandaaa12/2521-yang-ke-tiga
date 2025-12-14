// Dashboard Service - Queez Learning Platform
// Handles dashboard data for students and teachers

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

export interface Course {
  id: string;
  teacher_id: string;
  title: string;
  description: string;
  class_code: string;
  is_active: boolean;
  created_at: string;
  teacher_name?: string;
  quiz_count?: number;
  enrolled_students?: number;
}

export interface Assignment {
  id: string;
  course_id: string;
  teacher_id: string;
  title: string;
  description: string;
  due_date: string;
  created_at: string;
  course_title?: string;
  teacher_name?: string;
  assignment_status?: 'upcoming' | 'due_today' | 'overdue';
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  time_display?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  institution?: string;
  level?: string;
  total_points?: number;
  level_number?: number;
}

export interface StudentDashboardData {
  student: any;
  is_enrolled: boolean;
  courses: Course[];
  assignments: Assignment[];
  calendar_deadlines: Record<string, any[]>;
  notifications: Notification[];
}

export interface TeacherStats {
  total_students: number;
  total_courses: number;
  total_quizzes: number;
  total_assignments: number;
}

export interface TeacherDashboardData {
  stats: TeacherStats;
  courses: Course[];
  quizzes: any[];
  recent_activities: any[];
}

// =============================================
// STUDENT DASHBOARD FUNCTIONS
// =============================================

export async function getStudentDashboardData(): Promise<StudentDashboardData> {
  const response = await fetch(`${API_BASE_URL}/student/dashboard-data`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: StudentDashboardData }>(response);
  return result.data;
}

// =============================================
// TEACHER DASHBOARD FUNCTIONS
// =============================================

export async function getTeacherDashboard(): Promise<TeacherDashboardData> {
  const response = await fetch(`${API_BASE_URL}/teacher/dashboard`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: TeacherDashboardData }>(response);
  return result.data;
}

export async function getTeacherDashboardStats(): Promise<TeacherDashboardData> {
  const response = await fetch(`${API_BASE_URL}/teacher/dashboard-stats`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: TeacherDashboardData }>(response);
  return result.data;
}

export async function getStudents(): Promise<Student[]> {
  const response = await fetch(`${API_BASE_URL}/teacher/students`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: Student[] }>(response);
  return result.data;
}
