// Database helper functions untuk Queez Learning Platform
// Menggunakan Supabase PostgreSQL

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// =============================================
// USER FUNCTIONS
// =============================================

export async function createUser(userData: any) {
  const { data, error } = await supabase
    .from('users')
    .insert([userData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getUserById(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  return data;
}

export async function getUserByEmail(email: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error) return null;
  return data;
}

export async function updateUser(userId: string, updates: any) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// STUDENT FUNCTIONS
// =============================================

export async function createStudent(studentData: any) {
  const { data, error } = await supabase
    .from('students')
    .insert([studentData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getStudentByUserId(userId: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) return null;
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

export async function addStudentPoints(userId: string, points: number) {
  const student = await getStudentByUserId(userId);
  if (!student) throw new Error('Student not found');
  
  const newPoints = student.total_points + points;
  const newLevel = Math.floor(newPoints / 100) + 1;
  
  return await updateStudent(userId, {
    total_points: newPoints,
    level: newLevel
  });
}

// =============================================
// TEACHER FUNCTIONS
// =============================================

export async function createTeacher(teacherData: any) {
  const { data, error } = await supabase
    .from('teachers')
    .insert([teacherData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getTeacherByUserId(userId: string) {
  const { data, error } = await supabase
    .from('teachers')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error) return null;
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
// COURSE FUNCTIONS
// =============================================

export async function createCourse(courseData: any) {
  const { data, error } = await supabase
    .from('courses')
    .insert([courseData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getCoursesByTeacherId(teacherId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getCourseById(courseId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .single();
  
  if (error) throw error;
  return data;
}

export async function getStudentCourses(studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      courses (
        *,
        users!courses_teacher_id_fkey (name)
      )
    `)
    .eq('student_id', studentId);
  
  if (error) throw error;
  return data || [];
}

// =============================================
// ENROLLMENT FUNCTIONS
// =============================================

export async function enrollStudent(courseId: string, studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .insert([{ course_id: courseId, student_id: studentId }])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getEnrollmentCount(courseId: string) {
  const { count, error } = await supabase
    .from('course_enrollments')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseId);
  
  if (error) throw error;
  return count || 0;
}

// =============================================
// QUIZ FUNCTIONS
// =============================================

export async function createQuiz(quizData: any) {
  const { data, error } = await supabase
    .from('quizzes')
    .insert([quizData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getQuizzesByTeacherId(teacherId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`
      *,
      courses (title)
    `)
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getQuizzesByCourseId(courseId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getQuizById(quizId: string) {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single();
  
  if (error) throw error;
  return data;
}

// =============================================
// QUIZ QUESTION FUNCTIONS
// =============================================

export async function createQuizQuestion(questionData: any) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .insert([questionData])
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
  
  if (error) throw error;
  return data || [];
}

// =============================================
// QUIZ SUBMISSION FUNCTIONS
// =============================================

export async function createQuizSubmission(submissionData: any) {
  const { data, error } = await supabase
    .from('quiz_submissions')
    .insert([submissionData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getStudentSubmissions(studentId: string) {
  const { data, error } = await supabase
    .from('quiz_submissions')
    .select(`
      *,
      quizzes (
        title,
        courses (title)
      )
    `)
    .eq('student_id', studentId)
    .order('submitted_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getQuizSubmissionCount(quizId: string) {
  const { count, error } = await supabase
    .from('quiz_submissions')
    .select('*', { count: 'exact', head: true })
    .eq('quiz_id', quizId);
  
  if (error) throw error;
  return count || 0;
}

// =============================================
// ASSIGNMENT FUNCTIONS
// =============================================

export async function createAssignment(assignmentData: any) {
  const { data, error } = await supabase
    .from('assignments')
    .insert([assignmentData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getStudentAssignments(studentId: string) {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      course_id,
      courses!inner (
        assignments (
          *,
          courses (title),
          users!assignments_teacher_id_fkey (name)
        )
      )
    `)
    .eq('student_id', studentId);
  
  if (error) throw error;
  
  // Flatten assignments
  const assignments: any[] = [];
  if (data) {
    for (const enrollment of data) {
      if (enrollment.courses && 'assignments' in enrollment.courses) {
        const courseAssignments = (enrollment.courses as any).assignments;
        if (Array.isArray(courseAssignments)) {
          assignments.push(...courseAssignments);
        }
      }
    }
  }
  
  return assignments;
}

export async function getAssignmentsByCourseId(courseId: string) {
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .eq('course_id', courseId)
    .order('due_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

// =============================================
// NOTIFICATION FUNCTIONS
// =============================================

export async function createNotification(notificationData: any) {
  const { data, error } = await supabase
    .from('notifications')
    .insert([notificationData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getUserNotifications(userId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function markNotificationAsRead(notificationId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteNotification(notificationId: string) {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId);
  
  if (error) throw error;
  return true;
}

export async function getUnreadNotificationCount(userId: string) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  
  if (error) throw error;
  return count || 0;
}

// =============================================
// LEADERBOARD FUNCTIONS
// =============================================

export async function getLeaderboard(limit: number = 10) {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*')
    .limit(limit);
  
  if (error) throw error;
  return data || [];
}

export async function getStudentRank(userId: string) {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('position')
    .eq('user_id', userId)
    .single();
  
  if (error) return null;
  return data?.position || null;
}

// =============================================
// ACHIEVEMENT FUNCTIONS
// =============================================

export async function getAllAchievements() {
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .order('points_required', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

export async function getStudentAchievements(studentId: string) {
  const { data, error } = await supabase
    .from('student_achievements')
    .select(`
      *,
      achievements (*)
    `)
    .eq('student_id', studentId)
    .order('earned_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function awardAchievement(studentId: string, achievementId: string) {
  const { data, error } = await supabase
    .from('student_achievements')
    .insert([{ student_id: studentId, achievement_id: achievementId }])
    .select()
    .single();
  
  if (error) {
    // Achievement might already be awarded (unique constraint)
    return null;
  }
  return data;
}

// =============================================
// STATISTICS FUNCTIONS
// =============================================

export async function getTeacherStats(teacherId: string) {
  // Get courses count
  const courses = await getCoursesByTeacherId(teacherId);
  
  // Get total students (unique across all courses)
  const { data: enrollments, error: enrollError } = await supabase
    .from('course_enrollments')
    .select('student_id, courses!inner(teacher_id)')
    .eq('courses.teacher_id', teacherId);
  
  const uniqueStudents = enrollments 
    ? new Set(enrollments.map(e => e.student_id)).size 
    : 0;
  
  // Get quizzes count
  const quizzes = await getQuizzesByTeacherId(teacherId);
  
  // Get assignments count
  let assignmentCount = 0;
  for (const course of courses) {
    const assignments = await getAssignmentsByCourseId(course.id);
    assignmentCount += assignments.length;
  }
  
  return {
    total_students: uniqueStudents,
    total_courses: courses.length,
    total_quizzes: quizzes.length,
    total_assignments: assignmentCount
  };
}

export async function getStudentStats(studentId: string) {
  const student = await getStudentByUserId(studentId);
  const courses = await getStudentCourses(studentId);
  const submissions = await getStudentSubmissions(studentId);
  const achievements = await getStudentAchievements(studentId);
  const rank = await getStudentRank(studentId);
  
  return {
    total_points: student?.total_points || 0,
    level: student?.level || 1,
    rank: rank || 0,
    courses_count: courses.length,
    quizzes_completed: submissions.length,
    achievements_count: achievements.length
  };
}
