// Seed demo data untuk Queez Learning Platform
// Run this once to populate demo data

import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

async function seedDemoData() {
  console.log('🌱 Starting seed process...');

  try {
    // =============================================
    // 1. CREATE DEMO TEACHER - Mellanda Kurniawati
    // =============================================
    console.log('\n1️⃣ Creating demo teacher account...');
    
    const teacherEmail = 'mellanda.kurniawati@teacher.com';
    const teacherPassword = 'queez2521';
    
    const { data: teacherAuth, error: teacherAuthError } = await supabase.auth.admin.createUser({
      email: teacherEmail,
      password: teacherPassword,
      email_confirm: true,
      user_metadata: {
        name: 'Mellanda Kurniawati',
        role: 'teacher',
        institution: 'SMA Negeri 1 Jakarta',
        subject: 'Kimia'
      }
    });

    if (teacherAuthError) {
      console.log('Teacher auth error (might already exist):', teacherAuthError.message);
    } else {
      console.log('✅ Teacher auth account created:', teacherAuth.user.id);
      
      const teacherId = teacherAuth.user.id;
      
      await kv.set(`user:${teacherId}`, {
        id: teacherId,
        name: 'Mellanda Kurniawati',
        email: teacherEmail,
        role: 'teacher',
        institution: 'SMA Negeri 1 Jakarta',
        subject: 'Kimia',
        phone: '081234567890',
        created_at: new Date().toISOString()
      });
      
      await kv.set(`teacher:${teacherId}`, {
        user_id: teacherId,
        bio: 'Guru Kimia berpengalaman 10 tahun',
        school_name: 'SMA Negeri 1 Jakarta',
        courses: [],
        total_students: 24
      });
      
      console.log('✅ Teacher data stored in KV');

      // =============================================
      // 2. CREATE DEMO COURSES
      // =============================================
      console.log('\n2️⃣ Creating demo courses...');
      
      const course1Id = crypto.randomUUID();
      const course2Id = crypto.randomUUID();
      
      const course1 = {
        id: course1Id,
        teacher_id: teacherId,
        title: 'Kimia Dasar',
        description: 'Memahami konsep dasar kimia: atom, molekul, ikatan kimia, dan reaksi kimia',
        class_code: 'KIM001',
        enrolled_students: 24,
        quizzes: [],
        assignments: [],
        created_at: new Date().toISOString()
      };
      
      const course2 = {
        id: course2Id,
        teacher_id: teacherId,
        title: 'Kimia Organik',
        description: 'Mempelajari senyawa karbon, struktur organik, dan reaksi organik',
        class_code: 'KIM002',
        enrolled_students: 24,
        quizzes: [],
        assignments: [],
        created_at: new Date().toISOString()
      };
      
      await kv.set(`course:${course1Id}`, course1);
      await kv.set(`course:teacher:${teacherId}:${course1Id}`, course1);
      await kv.set(`course:${course2Id}`, course2);
      await kv.set(`course:teacher:${teacherId}:${course2Id}`, course2);
      
      console.log('✅ Courses created:', course1.title, course2.title);

      // =============================================
      // 3. CREATE DEMO QUIZZES
      // =============================================
      console.log('\n3️⃣ Creating demo quizzes...');
      
      const quiz1Id = crypto.randomUUID();
      const quiz2Id = crypto.randomUUID();
      const quiz3Id = crypto.randomUUID();
      
      const quizzes = [
        {
          id: quiz1Id,
          course_id: course1Id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Dasar - Atom dan Molekul',
          description: 'Quiz tentang struktur atom dan molekul',
          time_limit: 30,
          total_questions: 10,
          completed_students: 18,
          created_at: new Date().toISOString()
        },
        {
          id: quiz2Id,
          course_id: course1Id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Dasar - Tabel Periodik',
          description: 'Quiz tentang tabel periodik unsur',
          time_limit: 25,
          total_questions: 8,
          completed_students: 12,
          created_at: new Date().toISOString()
        },
        {
          id: quiz3Id,
          course_id: course2Id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Organik - Hidrokarbon',
          description: 'Quiz tentang senyawa hidrokarbon',
          time_limit: 40,
          total_questions: 12,
          completed_students: 6,
          created_at: new Date().toISOString()
        }
      ];
      
      for (const quiz of quizzes) {
        await kv.set(`quiz:${quiz.id}`, quiz);
      }
      
      // Update courses with quiz IDs
      course1.quizzes = [quiz1Id, quiz2Id];
      course2.quizzes = [quiz3Id];
      
      await kv.set(`course:${course1Id}`, course1);
      await kv.set(`course:${course2Id}`, course2);
      
      console.log('✅ Quizzes created: 3 quizzes');

      // =============================================
      // 4. CREATE DEMO ASSIGNMENTS
      // =============================================
      console.log('\n4️⃣ Creating demo assignments...');
      
      const assignment1Id = crypto.randomUUID();
      const assignment2Id = crypto.randomUUID();
      const assignment3Id = crypto.randomUUID();
      
      const assignments = [
        {
          id: assignment1Id,
          course_id: course1Id,
          teacher_id: teacherId,
          title: 'Tugas: Tabel Periodik',
          description: 'Buatlah tabel periodik unsur dengan keterangan lengkap untuk setiap golongan',
          due_date: '2024-11-12T23:59:59',
          created_at: new Date().toISOString()
        },
        {
          id: assignment2Id,
          course_id: course2Id,
          teacher_id: teacherId,
          title: 'Tugas: Reaksi Organik',
          description: 'Analisis mekanisme reaksi substitusi dan eliminasi pada senyawa organik',
          due_date: '2024-11-12T23:59:59',
          created_at: new Date().toISOString()
        },
        {
          id: assignment3Id,
          course_id: course1Id,
          teacher_id: teacherId,
          title: 'Tugas: Ikatan Kimia',
          description: 'Jelaskan perbedaan ikatan ionik, kovalen, dan logam dengan contoh',
          due_date: '2024-11-18T23:59:59',
          created_at: new Date().toISOString()
        }
      ];
      
      for (const assignment of assignments) {
        await kv.set(`assignment:${assignment.id}`, assignment);
      }
      
      // Update courses with assignment IDs
      course1.assignments = [assignment1Id, assignment3Id];
      course2.assignments = [assignment2Id];
      
      await kv.set(`course:${course1Id}`, course1);
      await kv.set(`course:${course2Id}`, course2);
      
      console.log('✅ Assignments created: 3 assignments');
    }

    // =============================================
    // 5. CREATE DEMO STUDENT - Yoon Jaehyuk
    // =============================================
    console.log('\n5️⃣ Creating demo student account...');
    
    const studentEmail = 'yoon.jaehyuk@student.com';
    const studentPassword = 'queez2521';
    
    const { data: studentAuth, error: studentAuthError } = await supabase.auth.admin.createUser({
      email: studentEmail,
      password: studentPassword,
      email_confirm: true,
      user_metadata: {
        name: 'Yoon Jaehyuk',
        role: 'student',
        institution: 'SMA Negeri 1 Jakarta',
        level: 'Kelas 11'
      }
    });

    if (studentAuthError) {
      console.log('Student auth error (might already exist):', studentAuthError.message);
    } else {
      console.log('�� Student auth account created:', studentAuth.user.id);
      
      const studentId = studentAuth.user.id;
      
      await kv.set(`user:${studentId}`, {
        id: studentId,
        name: 'Yoon Jaehyuk',
        email: studentEmail,
        role: 'student',
        institution: 'SMA Negeri 1 Jakarta',
        level: 'Kelas 11',
        phone: '081234567891',
        created_at: new Date().toISOString()
      });
      
      await kv.set(`student:${studentId}`, {
        user_id: studentId,
        total_points: 250,
        level: 3,
        leaderboard_position: 5,
        achievements: []
      });
      
      console.log('✅ Student data stored in KV');

      // Get courses to enroll
      const courses = await kv.getByPrefix('course:');
      
      // Enroll student in all courses
      for (const course of courses) {
        if (course.id) {
          const enrollmentId = crypto.randomUUID();
          await kv.set(`enrollment:${studentId}:${enrollmentId}`, {
            id: enrollmentId,
            course_id: course.id,
            student_id: studentId,
            enrolled_at: new Date().toISOString()
          });
        }
      }
      
      console.log('✅ Student enrolled in courses');

      // =============================================
      // 6. CREATE NOTIFICATIONS FOR STUDENT
      // =============================================
      console.log('\n6️⃣ Creating demo notifications...');
      
      const notifications = [
        {
          id: crypto.randomUUID(),
          user_id: studentId,
          type: 'assignment',
          title: 'Tugas Baru: Tabel Periodik',
          message: 'Ibu Mellanda memberikan tugas baru di Kimia Dasar. Deadline: 12 Nov 2024',
          is_read: false,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          time_display: '2 jam yang lalu'
        },
        {
          id: crypto.randomUUID(),
          user_id: studentId,
          type: 'assignment',
          title: 'Reminder: Deadline Besok!',
          message: 'Jangan lupa! Tugas Reaksi Organik deadline besok 12 Nov 2024',
          is_read: false,
          created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
          time_display: '5 jam yang lalu'
        },
        {
          id: crypto.randomUUID(),
          user_id: studentId,
          type: 'achievement',
          title: 'Level Up! 🎉',
          message: 'Selamat! Kamu naik ke Level 3. Keep learning!',
          is_read: true,
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
          time_display: '2 hari yang lalu'
        },
        {
          id: crypto.randomUUID(),
          user_id: studentId,
          type: 'quiz',
          title: 'Quiz Baru Tersedia',
          message: 'Quiz Hidrokarbon sudah bisa dikerjakan di Kimia Organik',
          is_read: false,
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          time_display: '1 hari yang lalu'
        }
      ];
      
      for (const notification of notifications) {
        await kv.set(`notification:${studentId}:${notification.id}`, notification);
      }
      
      console.log('✅ Notifications created: 4 notifications');
    }

    console.log('\n✅ ===================================');
    console.log('✅ SEED COMPLETE!');
    console.log('✅ ===================================');
    console.log('\n📧 Demo Accounts:');
    console.log('Teacher:');
    console.log('  Email: mellanda.kurniawati@teacher.com');
    console.log('  Password: queez2521');
    console.log('\nStudent:');
    console.log('  Email: yoon.jaehyuk@student.com');
    console.log('  Password: queez2521');
    console.log('\n===================================\n');

  } catch (error) {
    console.error('❌ Seed error:', error);
  }
}

// Run seed if this file is executed directly
if (import.meta.main) {
  await seedDemoData();
  Deno.exit(0);
}

export { seedDemoData };