-- =============================================
-- QUEEZ LEARNING PROJECT - SUPABASE MIGRATION
-- Complete Database Schema
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. USERS TABLE (Synced with Supabase Auth)
-- =============================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher')),
    institution VARCHAR(255),
    level VARCHAR(100),
    subject VARCHAR(100),
    phone VARCHAR(50),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);

-- =============================================
-- 2. STUDENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    total_points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    leaderboard_position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

CREATE INDEX idx_students_user_id ON public.students(user_id);
CREATE INDEX idx_students_points ON public.students(total_points DESC);

-- =============================================
-- 3. TEACHERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    bio TEXT,
    school_name VARCHAR(255),
    total_students INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

CREATE INDEX idx_teachers_user_id ON public.teachers(user_id);

-- =============================================
-- 4. COURSES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    class_code VARCHAR(50) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_courses_teacher_id ON public.courses(teacher_id);
CREATE INDEX idx_courses_class_code ON public.courses(class_code);

-- =============================================
-- 5. COURSE ENROLLMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.course_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(course_id, student_id)
);

CREATE INDEX idx_enrollments_course_id ON public.course_enrollments(course_id);
CREATE INDEX idx_enrollments_student_id ON public.course_enrollments(student_id);

-- =============================================
-- 6. QUIZZES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    time_limit INTEGER DEFAULT 30,
    total_questions INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quizzes_course_id ON public.quizzes(course_id);
CREATE INDEX idx_quizzes_teacher_id ON public.quizzes(teacher_id);

-- =============================================
-- 7. QUIZ QUESTIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer VARCHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    points INTEGER DEFAULT 10,
    order_number INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_questions_quiz_id ON public.quiz_questions(quiz_id);

-- =============================================
-- 8. QUIZ SUBMISSIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.quiz_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    score DECIMAL(5,2) DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    answers JSONB,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_submissions_quiz_id ON public.quiz_submissions(quiz_id);
CREATE INDEX idx_submissions_student_id ON public.quiz_submissions(student_id);

-- =============================================
-- 9. ASSIGNMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_assignments_course_id ON public.assignments(course_id);
CREATE INDEX idx_assignments_teacher_id ON public.assignments(teacher_id);
CREATE INDEX idx_assignments_due_date ON public.assignments(due_date);

-- =============================================
-- 10. NOTIFICATIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- =============================================
-- 11. ACHIEVEMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(10),
    points_required INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 12. STUDENT ACHIEVEMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.student_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, achievement_id)
);

CREATE INDEX idx_student_achievements_student_id ON public.student_achievements(student_id);

-- =============================================
-- 13. LEADERBOARD VIEW (Virtual Table)
-- =============================================
CREATE OR REPLACE VIEW public.leaderboard AS
SELECT 
    s.id,
    s.user_id,
    u.name,
    u.email,
    s.total_points,
    s.level,
    ROW_NUMBER() OVER (ORDER BY s.total_points DESC, u.name ASC) as position
FROM public.students s
JOIN public.users u ON s.user_id = u.id
WHERE u.role = 'student'
ORDER BY s.total_points DESC;

-- =============================================
-- 14. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_achievements ENABLE ROW LEVEL SECURITY;

-- Users: Can read their own data
CREATE POLICY "Users can view own data" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Students: Can read their own data
CREATE POLICY "Students can view own data" ON public.students
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students can update own data" ON public.students
    FOR UPDATE USING (auth.uid() = user_id);

-- Teachers: Can read their own data
CREATE POLICY "Teachers can view own data" ON public.teachers
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Teachers can update own data" ON public.teachers
    FOR UPDATE USING (auth.uid() = user_id);

-- Courses: Teachers can CRUD their own courses, students can read enrolled courses
CREATE POLICY "Teachers can manage own courses" ON public.courses
    FOR ALL USING (auth.uid() = teacher_id);

CREATE POLICY "Students can view enrolled courses" ON public.courses
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.course_enrollments 
            WHERE course_id = id AND student_id = auth.uid()
        )
    );

-- Course Enrollments: Students can view their enrollments
CREATE POLICY "Students can view own enrollments" ON public.course_enrollments
    FOR SELECT USING (auth.uid() = student_id);

-- Quizzes: Teachers can CRUD, students can view enrolled course quizzes
CREATE POLICY "Teachers can manage own quizzes" ON public.quizzes
    FOR ALL USING (auth.uid() = teacher_id);

CREATE POLICY "Students can view course quizzes" ON public.quizzes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.course_enrollments 
            WHERE course_id = quizzes.course_id AND student_id = auth.uid()
        )
    );

-- Quiz Questions: Same as quizzes
CREATE POLICY "Teachers can manage quiz questions" ON public.quiz_questions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.quizzes 
            WHERE id = quiz_id AND teacher_id = auth.uid()
        )
    );

CREATE POLICY "Students can view course quiz questions" ON public.quiz_questions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.quizzes q
            JOIN public.course_enrollments ce ON q.course_id = ce.course_id
            WHERE q.id = quiz_id AND ce.student_id = auth.uid()
        )
    );

-- Quiz Submissions: Students can view/create own submissions
CREATE POLICY "Students can view own submissions" ON public.quiz_submissions
    FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create own submissions" ON public.quiz_submissions
    FOR INSERT WITH CHECK (auth.uid() = student_id);

-- Assignments: Teachers can manage, students can view
CREATE POLICY "Teachers can manage assignments" ON public.assignments
    FOR ALL USING (auth.uid() = teacher_id);

CREATE POLICY "Students can view course assignments" ON public.assignments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.course_enrollments 
            WHERE course_id = assignments.course_id AND student_id = auth.uid()
        )
    );

-- Notifications: Users can view/manage their own notifications
CREATE POLICY "Users can manage own notifications" ON public.notifications
    FOR ALL USING (auth.uid() = user_id);

-- Achievements: Everyone can read
CREATE POLICY "Anyone can view achievements" ON public.achievements
    FOR SELECT USING (true);

-- Student Achievements: Students can view their own
CREATE POLICY "Students can view own achievements" ON public.student_achievements
    FOR SELECT USING (auth.uid() = student_id);

-- =============================================
-- 15. FUNCTIONS AND TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teachers_updated_at BEFORE UPDATE ON public.teachers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON public.courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quizzes_updated_at BEFORE UPDATE ON public.quizzes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update leaderboard positions
CREATE OR REPLACE FUNCTION update_leaderboard_positions()
RETURNS TRIGGER AS $$
BEGIN
    WITH ranked_students AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY total_points DESC) as new_position
        FROM public.students
    )
    UPDATE public.students
    SET leaderboard_position = ranked_students.new_position
    FROM ranked_students
    WHERE students.id = ranked_students.id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update leaderboard when points change
CREATE TRIGGER update_leaderboard_on_points_change
    AFTER INSERT OR UPDATE OF total_points ON public.students
    FOR EACH STATEMENT
    EXECUTE FUNCTION update_leaderboard_positions();

-- =============================================
-- 16. INSERT DEMO ACHIEVEMENTS
-- =============================================
INSERT INTO public.achievements (name, description, icon, points_required) VALUES
('First Steps', 'Selesaikan quiz pertama kamu', '🎯', 0),
('Getting Started', 'Kumpulkan 100 poin', '⭐', 100),
('Rising Star', 'Kumpulkan 500 poin', '🌟', 500),
('Quiz Master', 'Selesaikan 10 quiz', '🏆', 0),
('Perfect Score', 'Dapatkan nilai 100 di sebuah quiz', '💯', 0),
('Dedicated Learner', 'Kumpulkan 1000 poin', '🎓', 1000),
('Champion', 'Kumpulkan 2500 poin', '👑', 2500),
('Legend', 'Kumpulkan 5000 poin', '🔥', 5000);

-- =============================================
-- MIGRATION COMPLETE
-- =============================================
