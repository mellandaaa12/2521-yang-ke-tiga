import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as db from './database.tsx';
import { seedDemoDataPostgres } from './seed-postgres.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Auto-seed demo data on first request
let seeded = false;
async function ensureDemoData() {
  if (!seeded) {
    try {
      const users = await db.getUserByEmail('mellanda.kurniawati@teacher.com');
      if (!users) {
        console.log('🌱 No demo data found, seeding...');
        await seedDemoDataPostgres();
      } else {
        console.log('✅ Demo data already exists');
      }
      seeded = true;
    } catch (error) {
      console.error('Error checking/seeding demo data:', error);
      seeded = true; // Don't keep trying if there's an error
    }
  }
}

// Helper: Get user from auth token
async function getUserFromToken(token: string | undefined) {
  if (!token) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  
  return user;
}

// =============================================
// AUTH ROUTES
// =============================================

// Register
app.post('/make-server-4f5152ab/auth/register', async (c) => {
  await ensureDemoData();
  
  try {
    const body = await c.req.json();
    const { name, email, password, role, institution, level, subject } = body;

    if (!name || !email || !password || !role) {
      return c.json({ success: false, message: 'Missing required fields' }, 400);
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role, institution, level, subject }
    });

    if (authError) {
      console.log('Registration error:', authError);
      return c.json({ success: false, message: authError.message }, 400);
    }

    const userId = authData.user.id;

    // Store user data in database
    await db.createUser({
      id: userId,
      name,
      email,
      role,
      institution: institution || null,
      level: level || null,
      subject: subject || null
    });

    // Initialize role-specific data
    if (role === 'student') {
      await db.createStudent({
        user_id: userId,
        total_points: 0,
        level: 1
      });
    } else if (role === 'teacher') {
      await db.createTeacher({
        user_id: userId,
        bio: '',
        school_name: institution || '',
        total_students: 0
      });
    }

    // Auto-login
    const { data: sessionData, error: sessionError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (sessionError) {
      return c.json({ 
        success: false, 
        message: 'User created but login failed. Please login manually.' 
      }, 400);
    }

    return c.json({
      success: true,
      data: {
        access_token: sessionData.session.access_token,
        refresh_token: sessionData.session.refresh_token,
        user: {
          id: userId,
          name,
          email,
          role,
          institution,
          level,
          subject
        }
      },
      message: 'Registration successful'
    });

  } catch (error: any) {
    console.log('Registration error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Login
app.post('/make-server-4f5152ab/auth/login', async (c) => {
  await ensureDemoData();
  
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      return c.json({ success: false, message: 'Email and password required' }, 400);
    }

    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      console.log('Login error:', error);
      return c.json({ success: false, message: 'Invalid email or password' }, 401);
    }

    const userId = data.user.id;
    const userData = await db.getUserById(userId);

    if (!userData) {
      return c.json({ success: false, message: 'User data not found' }, 404);
    }

    return c.json({
      success: true,
      data: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        user: userData
      },
      message: 'Login successful'
    });

  } catch (error: any) {
    console.log('Login error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Logout
app.post('/make-server-4f5152ab/auth/logout', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (accessToken && accessToken !== 'null') {
      await supabase.auth.admin.signOut(accessToken);
    }

    return c.json({ success: true, message: 'Logout successful' });
  } catch (error: any) {
    return c.json({ success: true, message: 'Logout successful' });
  }
});

// Seed endpoint
app.post('/make-server-4f5152ab/auth/seed-demo-users', async (c) => {
  try {
    await seedDemoDataPostgres();
    return c.json({ 
      success: true, 
      message: 'Demo users seeded successfully' 
    });
  } catch (error: any) {
    console.log('Seed error:', error);
    return c.json({ 
      success: false, 
      message: error.message 
    }, 500);
  }
});

// =============================================
// STUDENT ROUTES
// =============================================

// Get student dashboard data
app.get('/make-server-4f5152ab/student/dashboard-data', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const userId = user.id;
    const userData = await db.getUserById(userId);
    const studentData = await db.getStudentByUserId(userId);
    const enrollments = await db.getStudentCourses(userId);
    const assignments = await db.getStudentAssignments(userId);
    const notifications = await db.getUserNotifications(userId);

    // Format courses
    const courses = enrollments.map((enrollment: any) => ({
      ...enrollment.courses,
      teacher_name: enrollment.courses.users?.name || 'Unknown Teacher',
      quiz_count: 0 // Will be populated separately if needed
    }));

    // Format assignments with status
    const formattedAssignments = assignments.map((assignment: any) => {
      const dueDate = new Date(assignment.due_date);
      const now = new Date();
      let status = 'upcoming';
      if (dueDate < now) status = 'overdue';
      else if (dueDate.toDateString() === now.toDateString()) status = 'due_today';
      
      return {
        ...assignment,
        course_title: assignment.courses?.title || 'Unknown Course',
        teacher_name: assignment.users?.name || 'Unknown Teacher',
        assignment_status: status
      };
    });

    // Create calendar deadlines
    const calendar_deadlines: Record<string, any[]> = {};
    for (const assignment of formattedAssignments) {
      const dateKey = assignment.due_date.split('T')[0];
      if (!calendar_deadlines[dateKey]) {
        calendar_deadlines[dateKey] = [];
      }
      calendar_deadlines[dateKey].push({
        title: assignment.title,
        course: assignment.course_title,
        status: assignment.assignment_status
      });
    }

    return c.json({
      success: true,
      data: {
        student: userData,
        is_enrolled: courses.length > 0,
        courses,
        assignments: formattedAssignments,
        calendar_deadlines,
        notifications
      },
      message: 'Student dashboard data retrieved'
    });

  } catch (error: any) {
    console.log('Dashboard data error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get student quizzes
app.get('/make-server-4f5152ab/student/quizzes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const enrollments = await db.getStudentCourses(user.id);
    const allQuizzes = [];
    
    for (const enrollment of enrollments) {
      const courseId = enrollment.courses.id;
      const quizzes = await db.getQuizzesByCourseId(courseId);
      
      for (const quiz of quizzes) {
        allQuizzes.push({
          ...quiz,
          course_title: enrollment.courses.title
        });
      }
    }

    return c.json({
      success: true,
      data: allQuizzes,
      message: 'Quizzes retrieved'
    });

  } catch (error: any) {
    console.log('Get quizzes error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get quiz with questions
app.get('/make-server-4f5152ab/student/quiz/:quizId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const quizId = c.req.param('quizId');
    const quiz = await db.getQuizById(quizId);
    const questions = await db.getQuizQuestions(quizId);

    return c.json({
      success: true,
      data: {
        quiz,
        questions
      },
      message: 'Quiz retrieved'
    });

  } catch (error: any) {
    console.log('Get quiz error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Submit quiz
app.post('/make-server-4f5152ab/student/submit-quiz', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { quiz_id, answers } = body;

    // Get quiz questions
    const questions = await db.getQuizQuestions(quiz_id);
    
    // Calculate score
    let correctCount = 0;
    let totalPoints = 0;
    
    for (const question of questions) {
      totalPoints += question.points;
      const studentAnswer = answers[question.id];
      if (studentAnswer === question.correct_answer) {
        correctCount++;
      }
    }
    
    const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;
    const earnedPoints = Math.floor((correctCount / questions.length) * totalPoints);

    // Save submission
    const submission = await db.createQuizSubmission({
      quiz_id,
      student_id: user.id,
      score: score.toFixed(2),
      total_points: earnedPoints,
      answers
    });

    // Add points to student
    await db.addStudentPoints(user.id, earnedPoints);

    // Create notification
    await db.createNotification({
      user_id: user.id,
      type: 'quiz',
      title: 'Quiz Selesai!',
      message: `Kamu mendapat skor ${score.toFixed(0)}% dan ${earnedPoints} poin!`,
      is_read: false
    });

    return c.json({
      success: true,
      data: {
        submission,
        score,
        earnedPoints,
        correctCount,
        totalQuestions: questions.length
      },
      message: 'Quiz submitted successfully'
    });

  } catch (error: any) {
    console.log('Submit quiz error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// =============================================
// TEACHER ROUTES
// =============================================

// Get teacher dashboard
app.get('/make-server-4f5152ab/teacher/dashboard', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const stats = await db.getTeacherStats(user.id);
    const courses = await db.getCoursesByTeacherId(user.id);
    const quizzes = await db.getQuizzesByTeacherId(user.id);

    return c.json({
      success: true,
      data: {
        stats,
        courses,
        quizzes,
        recent_activities: []
      },
      message: 'Teacher dashboard data retrieved'
    });

  } catch (error: any) {
    console.log('Teacher dashboard error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get teacher dashboard stats
app.get('/make-server-4f5152ab/teacher/dashboard-stats', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const stats = await db.getTeacherStats(user.id);
    const courses = await db.getCoursesByTeacherId(user.id);
    const quizzes = await db.getQuizzesByTeacherId(user.id);

    // Add enrollment counts to courses
    const coursesWithEnrollments = await Promise.all(
      courses.map(async (course: any) => {
        const enrollmentCount = await db.getEnrollmentCount(course.id);
        return {
          ...course,
          enrolled_students: enrollmentCount
        };
      })
    );

    // Add submission counts to quizzes
    const quizzesWithSubmissions = await Promise.all(
      quizzes.map(async (quiz: any) => {
        const submissionCount = await db.getQuizSubmissionCount(quiz.id);
        return {
          ...quiz,
          completed_students: submissionCount,
          total_students: stats.total_students,
          percentage: stats.total_students > 0 
            ? Math.round((submissionCount / stats.total_students) * 100)
            : 0
        };
      })
    );

    return c.json({
      success: true,
      data: {
        ...stats,
        courses: coursesWithEnrollments,
        quizzes: quizzesWithSubmissions,
        recent_activities: []
      },
      message: 'Dashboard stats retrieved'
    });

  } catch (error: any) {
    console.log('Dashboard stats error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get teacher profile
app.get('/make-server-4f5152ab/teacher/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const userData = await db.getUserById(user.id);

    return c.json({
      success: true,
      data: userData,
      message: 'Profile retrieved'
    });

  } catch (error: any) {
    console.log('Get profile error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Update teacher profile
app.put('/make-server-4f5152ab/teacher/update-profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { name, email, phone, password } = body;

    // Update user data
    const updates: any = { name, phone };
    if (email !== user.email) {
      updates.email = email;
      await supabase.auth.admin.updateUserById(user.id, { email });
    }

    const updatedUser = await db.updateUser(user.id, updates);

    // Update password if provided
    if (password && password.length > 0) {
      await supabase.auth.admin.updateUserById(user.id, { password });
    }

    return c.json({
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully'
    });

  } catch (error: any) {
    console.log('Update profile error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Create quiz
app.post('/make-server-4f5152ab/teacher/create-quiz', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { course_id, title, description, time_limit, questions } = body;

    // Create quiz
    const quiz = await db.createQuiz({
      course_id,
      teacher_id: user.id,
      title,
      description,
      time_limit: time_limit || 30,
      total_questions: questions.length,
      is_active: true
    });

    // Create questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await db.createQuizQuestion({
        quiz_id: quiz.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        correct_answer: q.correct_answer,
        points: q.points || 10,
        order_number: i + 1
      });
    }

    return c.json({
      success: true,
      data: quiz,
      message: 'Quiz created successfully'
    });

  } catch (error: any) {
    console.log('Create quiz error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get students (enrolled in teacher's courses)
app.get('/make-server-4f5152ab/teacher/students', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    // Get teacher's courses
    const courses = await db.getCoursesByTeacherId(user.id);
    const studentSet = new Set();
    const students: any[] = [];

    // Get all enrolled students
    for (const course of courses) {
      const { data: enrollments } = await supabase
        .from('course_enrollments')
        .select(`
          student_id,
          users!course_enrollments_student_id_fkey (
            id,
            name,
            email,
            institution,
            level
          ),
          students!students_user_id_fkey (
            total_points,
            level
          )
        `)
        .eq('course_id', course.id);

      if (enrollments) {
        for (const enrollment of enrollments) {
          if (!studentSet.has(enrollment.student_id)) {
            studentSet.add(enrollment.student_id);
            students.push({
              id: enrollment.student_id,
              ...(enrollment as any).users,
              ...(enrollment as any).students
            });
          }
        }
      }
    }

    return c.json({
      success: true,
      data: students,
      message: 'Students retrieved'
    });

  } catch (error: any) {
    console.log('Get students error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Get notifications
app.get('/make-server-4f5152ab/teacher/notifications', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const notifications = await db.getUserNotifications(user.id);

    return c.json({
      success: true,
      data: notifications,
      message: 'Notifications retrieved'
    });

  } catch (error: any) {
    console.log('Get notifications error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Delete notification
app.delete('/make-server-4f5152ab/teacher/notification/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUserFromToken(accessToken);
    
    if (!user) {
      return c.json({ success: false, message: 'Unauthorized' }, 401);
    }

    const notificationId = c.req.param('id');
    await db.deleteNotification(notificationId);

    return c.json({
      success: true,
      message: 'Notification deleted'
    });

  } catch (error: any) {
    console.log('Delete notification error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// =============================================
// GAMIFICATION ROUTES
// =============================================

// Get leaderboard
app.get('/make-server-4f5152ab/gamification/leaderboard', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '10');
    const leaderboard = await db.getLeaderboard(limit);

    return c.json({
      success: true,
      data: leaderboard,
      message: 'Leaderboard retrieved'
    });

  } catch (error: any) {
    console.log('Get leaderboard error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Health check
app.get('/make-server-4f5152ab/health', (c) => {
  return c.json({ 
    status: 'ok', 
    message: 'Queez Learning API Server (PostgreSQL) is running',
    timestamp: new Date().toISOString()
  });
});

Deno.serve(app.fetch);
