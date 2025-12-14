// Database helper functions untuk Queez Learning Platform
// Menggunakan KV Store (key-value store)

import * as kv from './kv_store.tsx';
import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Helper untuk generate ID
function generateId(): string {
  return crypto.randomUUID();
}

// =============================================
// USER FUNCTIONS
// =============================================

export async function createUser(userData: any) {
  const user = {
    id: userData.id || generateId(),
    ...userData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`user:${user.id}`, user);
  await kv.set(`user:email:${user.email}`, user.id);
  
  return user;
}

export async function getUserById(userId: string) {
  return await kv.get(`user:${userId}`);
}

export async function getUserByEmail(email: string) {
  const userId = await kv.get(`user:email:${email}`);
  if (!userId) return null;
  return await getUserById(userId);
}

export async function updateUser(userId: string, updates: any) {
  const user = await getUserById(userId);
  if (!user) throw new Error('User not found');
  
  const updatedUser = {
    ...user,
    ...updates,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`user:${userId}`, updatedUser);
  
  // Update email index if changed
  if (updates.email && updates.email !== user.email) {
    await kv.del(`user:email:${user.email}`);
    await kv.set(`user:email:${updates.email}`, userId);
  }
  
  return updatedUser;
}

// =============================================
// STUDENT FUNCTIONS
// =============================================

export async function createStudent(studentData: any) {
  const student = {
    id: generateId(),
    ...studentData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`student:${student.user_id}`, student);
  return student;
}

export async function getStudentByUserId(userId: string) {
  return await kv.get(`student:${userId}`);
}

export async function updateStudent(userId: string, updates: any) {
  const student = await getStudentByUserId(userId);
  if (!student) throw new Error('Student not found');
  
  const updatedStudent = {
    ...student,
    ...updates,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`student:${userId}`, updatedStudent);
  return updatedStudent;
}

export async function addStudentPoints(userId: string, points: number) {
  const student = await getStudentByUserId(userId);
  if (!student) throw new Error('Student not found');
  
  const newPoints = (student.total_points || 0) + points;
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
  const teacher = {
    id: generateId(),
    ...teacherData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`teacher:${teacher.user_id}`, teacher);
  return teacher;
}

export async function getTeacherByUserId(userId: string) {
  return await kv.get(`teacher:${userId}`);
}

export async function updateTeacher(userId: string, updates: any) {
  const teacher = await getTeacherByUserId(userId);
  if (!teacher) throw new Error('Teacher not found');
  
  const updatedTeacher = {
    ...teacher,
    ...updates,
    updated_at: new Date().toISOString()
  };
  
  await kv.set(`teacher:${userId}`, updatedTeacher);
  return updatedTeacher;
}

// =============================================
// COURSE FUNCTIONS
// =============================================

export async function createCourse(courseData: any) {
  const course = {
    id: generateId(),
    ...courseData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`course:${course.id}`, course);
  
  // Add to teacher's course list
  const teacherCourses = await kv.get(`teacher:${course.teacher_id}:courses`) || [];
  teacherCourses.push(course.id);
  await kv.set(`teacher:${course.teacher_id}:courses`, teacherCourses);
  
  return course;
}

export async function getCoursesByTeacherId(teacherId: string) {
  const courseIds = await kv.get(`teacher:${teacherId}:courses`) || [];
  const courses = [];
  
  for (const courseId of courseIds) {
    const course = await kv.get(`course:${courseId}`);
    if (course) {
      courses.push(course);
    }
  }
  
  return courses.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getCourseById(courseId: string) {
  return await kv.get(`course:${courseId}`);
}

export async function getStudentCourses(studentId: string) {
  const enrollmentIds = await kv.get(`student:${studentId}:enrollments`) || [];
  const enrollments = [];
  
  for (const enrollmentId of enrollmentIds) {
    const enrollment = await kv.get(`enrollment:${enrollmentId}`);
    if (enrollment) {
      const course = await getCourseById(enrollment.course_id);
      const teacher = await getUserById(course.teacher_id);
      
      enrollments.push({
        ...enrollment,
        courses: {
          ...course,
          users: teacher
        }
      });
    }
  }
  
  return enrollments;
}

// =============================================
// ENROLLMENT FUNCTIONS
// =============================================

export async function enrollStudent(courseId: string, studentId: string) {
  const enrollment = {
    id: generateId(),
    course_id: courseId,
    student_id: studentId,
    enrolled_at: new Date().toISOString()
  };
  
  await kv.set(`enrollment:${enrollment.id}`, enrollment);
  
  // Add to student's enrollment list
  const studentEnrollments = await kv.get(`student:${studentId}:enrollments`) || [];
  studentEnrollments.push(enrollment.id);
  await kv.set(`student:${studentId}:enrollments`, studentEnrollments);
  
  // Add to course's enrollment list
  const courseEnrollments = await kv.get(`course:${courseId}:enrollments`) || [];
  courseEnrollments.push(enrollment.id);
  await kv.set(`course:${courseId}:enrollments`, courseEnrollments);
  
  return enrollment;
}

export async function getEnrollmentCount(courseId: string) {
  const enrollments = await kv.get(`course:${courseId}:enrollments`) || [];
  return enrollments.length;
}

// Get all students enrolled in a teacher's courses
export async function getTeacherStudents(teacherId: string) {
  const courses = await getCoursesByTeacherId(teacherId);
  const studentMap = new Map();
  
  for (const course of courses) {
    const enrollmentIds = await kv.get(`course:${course.id}:enrollments`) || [];
    
    for (const enrollmentId of enrollmentIds) {
      const enrollment = await kv.get(`enrollment:${enrollmentId}`);
      if (enrollment && !studentMap.has(enrollment.student_id)) {
        const user = await getUserById(enrollment.student_id);
        const student = await getStudentByUserId(enrollment.student_id);
        
        if (user && student) {
          studentMap.set(enrollment.student_id, {
            id: enrollment.student_id,
            name: user.name,
            email: user.email,
            institution: user.institution,
            level: user.level,
            total_points: student.total_points || 0,
            student_level: student.level || 1
          });
        }
      }
    }
  }
  
  return Array.from(studentMap.values());
}

// =============================================
// QUIZ FUNCTIONS
// =============================================

export async function createQuiz(quizData: any) {
  const quiz = {
    id: generateId(),
    ...quizData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`quiz:${quiz.id}`, quiz);
  
  // Add to course's quiz list
  const courseQuizzes = await kv.get(`course:${quiz.course_id}:quizzes`) || [];
  courseQuizzes.push(quiz.id);
  await kv.set(`course:${quiz.course_id}:quizzes`, courseQuizzes);
  
  // Add to teacher's quiz list
  const teacherQuizzes = await kv.get(`teacher:${quiz.teacher_id}:quizzes`) || [];
  teacherQuizzes.push(quiz.id);
  await kv.set(`teacher:${quiz.teacher_id}:quizzes`, teacherQuizzes);
  
  return quiz;
}

export async function getQuizzesByTeacherId(teacherId: string) {
  const quizIds = await kv.get(`teacher:${teacherId}:quizzes`) || [];
  const quizzes = [];
  
  for (const quizId of quizIds) {
    const quiz = await kv.get(`quiz:${quizId}`);
    if (quiz) {
      const course = await getCourseById(quiz.course_id);
      quizzes.push({
        ...quiz,
        courses: { title: course?.title || 'Unknown Course' }
      });
    }
  }
  
  return quizzes.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getQuizzesByCourseId(courseId: string) {
  const quizIds = await kv.get(`course:${courseId}:quizzes`) || [];
  const quizzes = [];
  
  for (const quizId of quizIds) {
    const quiz = await kv.get(`quiz:${quizId}`);
    if (quiz) {
      quizzes.push(quiz);
    }
  }
  
  return quizzes.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getQuizById(quizId: string) {
  return await kv.get(`quiz:${quizId}`);
}

// =============================================
// QUIZ QUESTION FUNCTIONS
// =============================================

export async function createQuizQuestion(questionData: any) {
  const question = {
    id: generateId(),
    ...questionData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`question:${question.id}`, question);
  
  // Add to quiz's question list
  const quizQuestions = await kv.get(`quiz:${question.quiz_id}:questions`) || [];
  quizQuestions.push(question.id);
  await kv.set(`quiz:${question.quiz_id}:questions`, quizQuestions);
  
  return question;
}

export async function getQuizQuestions(quizId: string) {
  const questionIds = await kv.get(`quiz:${quizId}:questions`) || [];
  const questions = [];
  
  for (const questionId of questionIds) {
    const question = await kv.get(`question:${questionId}`);
    if (question) {
      questions.push(question);
    }
  }
  
  return questions.sort((a, b) => a.order_number - b.order_number);
}

// =============================================
// QUIZ SUBMISSION FUNCTIONS
// =============================================

export async function createQuizSubmission(submissionData: any) {
  const submission = {
    id: generateId(),
    ...submissionData,
    submitted_at: new Date().toISOString()
  };
  
  await kv.set(`submission:${submission.id}`, submission);
  
  // Add to student's submission list
  const studentSubmissions = await kv.get(`student:${submission.student_id}:submissions`) || [];
  studentSubmissions.push(submission.id);
  await kv.set(`student:${submission.student_id}:submissions`, studentSubmissions);
  
  // Add to quiz's submission list
  const quizSubmissions = await kv.get(`quiz:${submission.quiz_id}:submissions`) || [];
  quizSubmissions.push(submission.id);
  await kv.set(`quiz:${submission.quiz_id}:submissions`, quizSubmissions);
  
  return submission;
}

export async function getStudentSubmissions(studentId: string) {
  const submissionIds = await kv.get(`student:${studentId}:submissions`) || [];
  const submissions = [];
  
  for (const submissionId of submissionIds) {
    const submission = await kv.get(`submission:${submissionId}`);
    if (submission) {
      const quiz = await getQuizById(submission.quiz_id);
      const course = quiz ? await getCourseById(quiz.course_id) : null;
      
      submissions.push({
        ...submission,
        quizzes: {
          title: quiz?.title || 'Unknown Quiz',
          courses: { title: course?.title || 'Unknown Course' }
        }
      });
    }
  }
  
  return submissions.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
}

export async function getQuizSubmissionCount(quizId: string) {
  const submissions = await kv.get(`quiz:${quizId}:submissions`) || [];
  return submissions.length;
}

// =============================================
// ASSIGNMENT FUNCTIONS
// =============================================

export async function createAssignment(assignmentData: any) {
  const assignment = {
    id: generateId(),
    ...assignmentData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`assignment:${assignment.id}`, assignment);
  
  // Add to course's assignment list
  const courseAssignments = await kv.get(`course:${assignment.course_id}:assignments`) || [];
  courseAssignments.push(assignment.id);
  await kv.set(`course:${assignment.course_id}:assignments`, courseAssignments);
  
  return assignment;
}

export async function getStudentAssignments(studentId: string) {
  const enrollmentIds = await kv.get(`student:${studentId}:enrollments`) || [];
  const assignments = [];
  
  for (const enrollmentId of enrollmentIds) {
    const enrollment = await kv.get(`enrollment:${enrollmentId}`);
    if (enrollment) {
      const courseAssignments = await getAssignmentsByCourseId(enrollment.course_id);
      
      for (const assignment of courseAssignments) {
        const course = await getCourseById(assignment.course_id);
        const teacher = await getUserById(assignment.teacher_id);
        
        assignments.push({
          ...assignment,
          courses: { title: course?.title || 'Unknown Course' },
          users: { name: teacher?.name || 'Unknown Teacher' }
        });
      }
    }
  }
  
  return assignments.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
}

export async function getAssignmentsByCourseId(courseId: string) {
  const assignmentIds = await kv.get(`course:${courseId}:assignments`) || [];
  const assignments = [];
  
  for (const assignmentId of assignmentIds) {
    const assignment = await kv.get(`assignment:${assignmentId}`);
    if (assignment) {
      assignments.push(assignment);
    }
  }
  
  return assignments.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
}

// =============================================
// NOTIFICATION FUNCTIONS
// =============================================

export async function createNotification(notificationData: any) {
  const notification = {
    id: generateId(),
    ...notificationData,
    created_at: new Date().toISOString()
  };
  
  await kv.set(`notification:${notification.id}`, notification);
  
  // Add to user's notification list
  const userNotifications = await kv.get(`user:${notification.user_id}:notifications`) || [];
  userNotifications.push(notification.id);
  await kv.set(`user:${notification.user_id}:notifications`, userNotifications);
  
  return notification;
}

export async function getUserNotifications(userId: string) {
  const notificationIds = await kv.get(`user:${userId}:notifications`) || [];
  const notifications = [];
  
  for (const notificationId of notificationIds) {
    const notification = await kv.get(`notification:${notificationId}`);
    if (notification) {
      notifications.push(notification);
    }
  }
  
  return notifications.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function markNotificationAsRead(notificationId: string) {
  const notification = await kv.get(`notification:${notificationId}`);
  if (!notification) throw new Error('Notification not found');
  
  const updated = {
    ...notification,
    is_read: true
  };
  
  await kv.set(`notification:${notificationId}`, updated);
  return updated;
}

export async function deleteNotification(notificationId: string) {
  const notification = await kv.get(`notification:${notificationId}`);
  if (!notification) return true;
  
  await kv.del(`notification:${notificationId}`);
  
  // Remove from user's notification list
  const userNotifications = await kv.get(`user:${notification.user_id}:notifications`) || [];
  const filtered = userNotifications.filter((id: string) => id !== notificationId);
  await kv.set(`user:${notification.user_id}:notifications`, filtered);
  
  return true;
}

export async function getUnreadNotificationCount(userId: string) {
  const notificationIds = await kv.get(`user:${userId}:notifications`) || [];
  let count = 0;
  
  for (const notificationId of notificationIds) {
    const notification = await kv.get(`notification:${notificationId}`);
    if (notification && !notification.is_read) {
      count++;
    }
  }
  
  return count;
}

// =============================================
// LEADERBOARD FUNCTIONS
// =============================================

export async function getLeaderboard(limit: number = 10) {
  // Get all students and sort by points
  const studentKeys = await kv.getByPrefix('student:');
  const students = [];
  
  for (const item of studentKeys) {
    if (item.value && !item.key.includes(':enrollments') && !item.key.includes(':submissions')) {
      const user = await getUserById(item.value.user_id);
      if (user) {
        students.push({
          user_id: item.value.user_id,
          name: user.name,
          total_points: item.value.total_points || 0,
          level: item.value.level || 1,
          institution: user.institution
        });
      }
    }
  }
  
  // Sort by points
  students.sort((a, b) => b.total_points - a.total_points);
  
  // Add position
  return students.slice(0, limit).map((s, index) => ({
    ...s,
    position: index + 1
  }));
}

export async function getStudentRank(userId: string) {
  const leaderboard = await getLeaderboard(100); // Get top 100
  const found = leaderboard.find(s => s.user_id === userId);
  return found ? found.position : null;
}

// =============================================
// ACHIEVEMENT FUNCTIONS
// =============================================

export async function getAllAchievements() {
  const achievements = await kv.get('achievements:all') || [];
  return achievements.sort((a: any, b: any) => a.points_required - b.points_required);
}

export async function getStudentAchievements(studentId: string) {
  const achievementIds = await kv.get(`student:${studentId}:achievements`) || [];
  const achievements = [];
  
  for (const achievementId of achievementIds) {
    const achievement = await kv.get(`achievement:${achievementId}`);
    if (achievement) {
      achievements.push(achievement);
    }
  }
  
  return achievements.sort((a, b) => new Date(b.earned_at).getTime() - new Date(a.earned_at).getTime());
}

export async function awardAchievement(studentId: string, achievementId: string) {
  const studentAchievements = await kv.get(`student:${studentId}:achievements`) || [];
  
  if (studentAchievements.includes(achievementId)) {
    return null; // Already awarded
  }
  
  const achievement = {
    id: generateId(),
    student_id: studentId,
    achievement_id: achievementId,
    earned_at: new Date().toISOString()
  };
  
  await kv.set(`achievement:${achievement.id}`, achievement);
  
  studentAchievements.push(achievementId);
  await kv.set(`student:${studentId}:achievements`, studentAchievements);
  
  return achievement;
}

// =============================================
// STATISTICS FUNCTIONS
// =============================================

export async function getTeacherStats(teacherId: string) {
  // Get courses count
  const courses = await getCoursesByTeacherId(teacherId);
  
  // Get total students (unique across all courses)
  const uniqueStudents = new Set();
  for (const course of courses) {
    const enrollments = await kv.get(`course:${course.id}:enrollments`) || [];
    for (const enrollmentId of enrollments) {
      const enrollment = await kv.get(`enrollment:${enrollmentId}`);
      if (enrollment) {
        uniqueStudents.add(enrollment.student_id);
      }
    }
  }
  
  // Get quizzes count
  const quizzes = await getQuizzesByTeacherId(teacherId);
  
  // Get assignments count
  let assignmentCount = 0;
  for (const course of courses) {
    const assignments = await getAssignmentsByCourseId(course.id);
    assignmentCount += assignments.length;
  }
  
  return {
    total_students: uniqueStudents.size,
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