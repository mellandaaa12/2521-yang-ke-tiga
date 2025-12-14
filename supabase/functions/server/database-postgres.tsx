// Database functions for PostgreSQL tables
// Menggantikan KV Store dengan PostgreSQL relational database

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// =============================================
// USER FUNCTIONS
// =============================================

export async function getUserByEmail(email: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error) return null;
  return data;
}

export async function getUserById(id: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) return null;
  return data;
}

export async function createUser(userData: any) {
  const { data, error } = await supabase
    .from('users')
    .insert({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      institution: userData.institution,
      subject: userData.subject,
      level: userData.level,
      phone: userData.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateUser(id: string, updates: any) {
  const { data, error } = await supabase
    .from('users')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// TEACHER FUNCTIONS
// =============================================

export async function getTeacher(userId: string) {
  const { data, error } = await supabase
    .from('teachers')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) return null;
  return data;
}

export async function createTeacher(teacherData: any) {
  const { data, error } = await supabase
    .from('teachers')
    .insert({
      user_id: teacherData.user_id,
      bio: teacherData.bio,
      school_name: teacherData.school_name,
      total_students: teacherData.total_students || 0,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateTeacher(userId: string, updates: any) {
  const { data, error } = await supabase
    .from('teachers')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// STUDENT FUNCTIONS
// =============================================

export async function getStudent(userId: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) return null;
  return data;
}

export async function createStudent(studentData: any) {
  const { data, error } = await supabase
    .from('students')
    .insert({
      user_id: studentData.user_id,
      total_points: studentData.total_points || 0,
      level: studentData.level || 1,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateStudent(userId: string, updates: any) {
  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// COURSE FUNCTIONS
// =============================================

export async function getCourse(courseId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .single();
  
  if (error) return null;
  return data;
}

export async function getCoursesByTeacher(teacherId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });
  
  if (error) return [];
  return data;
}

export async function getEnrolledCourses(studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      courses (*)
    `)
    .eq('student_id', studentId);
  
  if (error) return [];
  return data.map(e => e.courses);
}

export async function createCourse(courseData: any) {
  const { data, error } = await supabase
    .from('courses')
    .insert({
      teacher_id: courseData.teacher_id,
      title: courseData.title,
      description: courseData.description,
      class_code: courseData.class_code,
      is_active: courseData.is_active !== undefined ? courseData.is_active : true,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function enrollStudent(courseId: string, studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .insert({
      course_id: courseId,
      student_id: studentId,
      enrolled_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// QUIZ FUNCTIONS
// =============================================

export async function getQuiz(quizId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single();
  
  if (error) return null;
  return data;
}

export async function getQuizzesByCourse(courseId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false });
  
  if (error) return [];
  return data;
}

export async function createQuiz(quizData: any) {
  const { data, error } = await supabase
    .from('quizzes')
    .insert({
      course_id: quizData.course_id,
      teacher_id: quizData.teacher_id,
      title: quizData.title,
      description: quizData.description,
      time_limit: quizData.time_limit,
      total_questions: quizData.total_questions,
      is_active: quizData.is_active !== undefined ? quizData.is_active : true,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getQuizQuestions(quizId: string) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('quiz_id', quizId)
    .order('order_number', { ascending: true });
  
  if (error) return [];
  return data;
}

export async function createQuizQuestion(questionData: any) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .insert({
      quiz_id: questionData.quiz_id,
      question_text: questionData.question_text,
      option_a: questionData.option_a,
      option_b: questionData.option_b,
      option_c: questionData.option_c,
      option_d: questionData.option_d,
      correct_answer: questionData.correct_answer,
      points: questionData.points || 10,
      order_number: questionData.order_number,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// ASSIGNMENT FUNCTIONS
// =============================================

export async function getAssignmentsByCourse(courseId: string) {
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .eq('course_id', courseId)
    .order('due_date', { ascending: true });
  
  if (error) return [];
  return data;
}

export async function createAssignment(assignmentData: any) {
  const { data, error } = await supabase
    .from('assignments')
    .insert({
      course_id: assignmentData.course_id,
      teacher_id: assignmentData.teacher_id,
      title: assignmentData.title,
      description: assignmentData.description,
      due_date: assignmentData.due_date,
      max_points: assignmentData.max_points || 100,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// LEADERBOARD FUNCTIONS
// =============================================

export async function getLeaderboard(limit: number = 10) {
  const { data, error } = await supabase
    .from('students')
    .select(`
      *,
      users (name, institution)
    `)
    .order('total_points', { ascending: false })
    .limit(limit);
  
  if (error) return [];
  return data.map(s => ({
    id: s.user_id,
    name: s.users.name,
    institution: s.users.institution,
    points: s.total_points,
    level: s.level
  }));
}

// =============================================
// NOTIFICATION FUNCTIONS
// =============================================

export async function getNotifications(userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  
  if (error) return [];
  return data;
}

export async function getUserNotifications(userId: string) {
  return await getNotifications(userId);
}

export async function createNotification(notifData: any) {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: notifData.user_id,
      title: notifData.title,
      message: notifData.message,
      type: notifData.type || 'info',
      is_read: false,
      created_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function markNotificationAsRead(notifId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notifId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteNotification(notifId: string) {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notifId);
  
  if (error) throw error;
  return true;
}

// =============================================
// ADDITIONAL FUNCTIONS FOR API
// =============================================

export async function getStudentByUserId(userId: string) {
  return await getStudent(userId);
}

export async function getStudentCourses(studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      courses (
        *,
        users (name)
      )
    `)
    .eq('student_id', studentId);
  
  if (error) return [];
  return data;
}

export async function getStudentAssignments(studentId: string) {
  // First, get the enrolled course IDs
  const { data: enrollments, error: enrollError } = await supabase
    .from('course_enrollments')
    .select('course_id')
    .eq('student_id', studentId);
  
  if (enrollError || !enrollments || enrollments.length === 0) {
    return [];
  }
  
  const courseIds = enrollments.map(e => e.course_id);
  
  // Then get assignments for those courses
  const { data, error } = await supabase
    .from('assignments')
    .select(`
      *,
      courses (title),
      users (name)
    `)
    .in('course_id', courseIds)
    .order('due_date', { ascending: true });
  
  if (error) {
    console.error('Error fetching assignments:', error);
    return [];
  }
  
  return data || [];
}

export async function getQuizzesByCourseId(courseId: string) {
  return await getQuizzesByCourse(courseId);
}

export async function getQuizById(quizId: string) {
  return await getQuiz(quizId);
}

export async function createQuizSubmission(submissionData: any) {
  const { data, error } = await supabase
    .from('quiz_submissions')
    .insert({
      quiz_id: submissionData.quiz_id,
      student_id: submissionData.student_id,
      score: submissionData.score,
      total_points: submissionData.total_points,
      answers: submissionData.answers,
      submitted_at: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function addStudentPoints(studentId: string, points: number) {
  const student = await getStudent(studentId);
  if (!student) return;
  
  const newPoints = (student.total_points || 0) + points;
  const newLevel = Math.floor(newPoints / 100) + 1;
  
  return await updateStudent(studentId, {
    total_points: newPoints,
    level: newLevel
  });
}

export async function getTeacherStats(teacherId: string) {
  // Count courses
  const { data: courses } = await supabase
    .from('courses')
    .select('id')
    .eq('teacher_id', teacherId);
  
  const courseIds = courses?.map(c => c.id) || [];
  
  // Count students (unique)
  const { data: enrollments } = await supabase
    .from('course_enrollments')
    .select('student_id')
    .in('course_id', courseIds);
  
  const uniqueStudents = new Set(enrollments?.map(e => e.student_id) || []);
  
  // Count quizzes
  const { data: quizzes } = await supabase
    .from('quizzes')
    .select('id')
    .eq('teacher_id', teacherId);
  
  // Count quiz submissions today
  const today = new Date().toISOString().split('T')[0];
  const { data: submissions } = await supabase
    .from('quiz_submissions')
    .select('id')
    .in('quiz_id', quizzes?.map(q => q.id) || [])
    .gte('submitted_at', today);
  
  return {
    total_courses: courses?.length || 0,
    total_quizzes: quizzes?.length || 0,
    total_students: uniqueStudents.size,
    submissions_today: submissions?.length || 0
  };
}

export async function getCoursesByTeacherId(teacherId: string) {
  return await getCoursesByTeacher(teacherId);
}

export async function getQuizzesByTeacherId(teacherId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });
  
  if (error) return [];
  return data;
}

export async function getEnrollmentCount(courseId: string) {
  const { count, error } = await supabase
    .from('course_enrollments')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseId);
  
  if (error) return 0;
  return count || 0;
}

export async function getQuizSubmissionCount(quizId: string) {
  const { count, error } = await supabase
    .from('quiz_submissions')
    .select('*', { count: 'exact', head: true })
    .eq('quiz_id', quizId);
  
  if (error) return 0;
  return count || 0;
}

export async function getTeacherStudents(teacherId: string) {
  const { data: courses } = await supabase
    .from('courses')
    .select('id')
    .eq('teacher_id', teacherId);
  
  if (!courses || courses.length === 0) return [];
  
  const courseIds = courses.map(c => c.id);
  
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      student_id,
      users (
        id,
        name,
        email,
        institution,
        level
      ),
      students (
        total_points,
        level
      )
    `)
    .in('course_id', courseIds);
  
  if (error) return [];
  
  // Remove duplicates
  const uniqueStudents = new Map();
  for (const enrollment of data) {
    if (!uniqueStudents.has(enrollment.student_id)) {
      uniqueStudents.set(enrollment.student_id, {
        id: enrollment.users.id,
        name: enrollment.users.name,
        email: enrollment.users.email,
        institution: enrollment.users.institution,
        level: enrollment.users.level,
        total_points: enrollment.students.total_points,
        student_level: enrollment.students.level
      });
    }
  }
  
  return Array.from(uniqueStudents.values());
}