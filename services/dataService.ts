// Data Service - Central data management
// Menggunakan Supabase untuk semua operasi data

import * as supabaseService from './supabase';
import type { 
  User, 
  Class, 
  Material, 
  Quiz, 
  QuizSubmission, 
  Note, 
  Todo,
  Notification 
} from './localStorage';

// ============================================
// USER OPERATIONS
// ============================================

export const createUser = async (user: User): Promise<User | null> => {
  return await supabaseService.createUser(user);
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  return await supabaseService.getUserByEmail(email);
};

export const getUserById = async (id: string): Promise<User | null> => {
  return await supabaseService.getUserById(id);
};

export const getAllStudents = async (): Promise<User[]> => {
  return await supabaseService.getAllStudents();
};

export const updateUser = async (id: string, updates: Partial<User>): Promise<User | null> => {
  return await supabaseService.updateUser(id, updates);
};

// ============================================
// CLASS OPERATIONS
// ============================================

export const createClass = async (classData: Class): Promise<Class | null> => {
  return await supabaseService.createClass(classData);
};

export const getClassesByTeacher = async (teacherId: string): Promise<Class[]> => {
  return await supabaseService.getClassesByTeacher(teacherId);
};

export const getClassesByStudent = async (studentId: string): Promise<Class[]> => {
  return await supabaseService.getClassesByStudent(studentId);
};

export const getClassById = async (id: string): Promise<Class | null> => {
  return await supabaseService.getClassById(id);
};

export const addStudentToClass = async (classId: string, studentId: string): Promise<boolean> => {
  return await supabaseService.addStudentToClass(classId, studentId);
};

// ============================================
// MATERIAL OPERATIONS
// ============================================

export const createMaterial = async (material: Material): Promise<Material | null> => {
  return await supabaseService.createMaterial(material);
};

export const getMaterialsByClass = async (classId: string): Promise<Material[]> => {
  return await supabaseService.getMaterialsByClass(classId);
};

export const getMaterialById = async (id: string): Promise<Material | null> => {
  return await supabaseService.getMaterialById(id);
};

// ============================================
// QUIZ OPERATIONS
// ============================================

export const createQuiz = async (quiz: Quiz): Promise<Quiz | null> => {
  return await supabaseService.createQuiz(quiz);
};

export const getQuizzesByClass = async (classId: string): Promise<Quiz[]> => {
  return await supabaseService.getQuizzesByClass(classId);
};

export const getQuizById = async (id: string): Promise<Quiz | null> => {
  return await supabaseService.getQuizById(id);
};

// ============================================
// QUIZ SUBMISSION OPERATIONS
// ============================================

export const createSubmission = async (submission: QuizSubmission): Promise<QuizSubmission | null> => {
  return await supabaseService.createSubmission(submission);
};

export const getSubmissionsByQuiz = async (quizId: string): Promise<QuizSubmission[]> => {
  return await supabaseService.getSubmissionsByQuiz(quizId);
};

export const getSubmissionByQuizAndStudent = async (quizId: string, studentId: string): Promise<QuizSubmission | null> => {
  return await supabaseService.getSubmissionByQuizAndStudent(quizId, studentId);
};

export const getSubmissionsByStudent = async (studentId: string): Promise<QuizSubmission[]> => {
  return await supabaseService.getSubmissionsByStudent(studentId);
};

// ============================================
// NOTE OPERATIONS
// ============================================

export const createNote = async (note: Note): Promise<Note | null> => {
  return await supabaseService.createNote(note);
};

export const getNotesByUser = async (userId: string): Promise<Note[]> => {
  return await supabaseService.getNotesByUser(userId);
};

export const updateNote = async (id: string, updates: Partial<Note>): Promise<Note | null> => {
  return await supabaseService.updateNote(id, updates);
};

export const deleteNote = async (id: string): Promise<boolean> => {
  return await supabaseService.deleteNote(id);
};

// ============================================
// TODO OPERATIONS
// ============================================

export const createTodo = async (todo: Todo): Promise<Todo | null> => {
  return await supabaseService.createTodo(todo);
};

export const getTodosByUser = async (userId: string): Promise<Todo[]> => {
  return await supabaseService.getTodosByUser(userId);
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<Todo | null> => {
  return await supabaseService.updateTodo(id, updates);
};

export const deleteTodo = async (id: string): Promise<boolean> => {
  return await supabaseService.deleteTodo(id);
};

// ============================================
// NOTIFICATION OPERATIONS
// ============================================

export const createNotification = async (notification: Notification): Promise<Notification | null> => {
  return await supabaseService.createNotification(notification);
};

export const getNotificationsByUser = async (userId: string): Promise<Notification[]> => {
  return await supabaseService.getNotificationsByUser(userId);
};

export const markNotificationAsRead = async (id: string): Promise<boolean> => {
  return await supabaseService.markNotificationAsRead(id);
};