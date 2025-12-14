// Seed default accounts untuk Queez Learning Platform
// Creates 1 default teacher and 1 default student account automatically
// These are permanent accounts stored in Supabase Auth + KV Store

import { createClient } from 'npm:@supabase/supabase-js@2';
import * as db from './database-kv.tsx';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

export async function seedDemoDataKV() {
  console.log('🌱 Creating default accounts...');

  try {
    // =============================================
    // 1. CREATE DEFAULT TEACHER ACCOUNT
    // =============================================
    console.log('\n👨‍🏫 Creating default teacher account...');
    
    const teacherEmail = 'guru@queez.com';
    const teacherPassword = 'queez2521';
    
    const { data: teacherAuth, error: teacherAuthError } = await supabase.auth.admin.createUser({
      email: teacherEmail,
      password: teacherPassword,
      email_confirm: true,
      user_metadata: {
        name: 'Guru Queez',
        role: 'teacher',
        institution: 'SMA Negeri 1 Jakarta',
        subject: 'Kimia'
      }
    });

    if (teacherAuthError) {
      console.log('Teacher account already exists:', teacherAuthError.message);
      // Try to get existing user
      const existingTeacher = await db.getUserByEmail(teacherEmail);
      if (!existingTeacher) {
        throw new Error('Cannot create or find teacher account');
      }
      console.log('✅ Using existing teacher account');
      return; // Data already seeded
    }

    const teacherId = teacherAuth.user.id;
    
    // Create user record in KV Store
    await db.createUser({
      id: teacherId,
      name: 'Guru Queez',
      email: teacherEmail,
      role: 'teacher',
      institution: 'SMA Negeri 1 Jakarta',
      subject: 'Kimia',
      phone: '081234567890'
    });
    
    // Create teacher record
    await db.createTeacher({
      user_id: teacherId,
      bio: 'Guru default Queez Learning Platform',
      school_name: 'SMA Negeri 1 Jakarta',
      total_students: 0
    });
    
    console.log('✅ Teacher account created and stored in Supabase');
    console.log('   Email: guru@queez.com');
    console.log('   Password: queez2521');

    // =============================================
    // 2. CREATE DEFAULT COURSES
    // =============================================
    console.log('\n📚 Creating default courses...');
    
    const course1 = await db.createCourse({
      teacher_id: teacherId,
      title: 'Kimia Dasar',
      description: 'Memahami konsep dasar kimia: atom, molekul, ikatan kimia, dan reaksi kimia',
      class_code: 'KIM001',
      is_active: true
    });
    
    const course2 = await db.createCourse({
      teacher_id: teacherId,
      title: 'Kimia Organik',
      description: 'Mempelajari senyawa karbon, struktur organik, dan reaksi organik',
      class_code: 'KIM002',
      is_active: true
    });
    
    console.log('✅ Default courses created');

    // =============================================
    // 3. CREATE DEFAULT QUIZZES
    // =============================================
    console.log('\n📝 Creating default quizzes...');
    
    const quiz1 = await db.createQuiz({
      course_id: course1.id,
      teacher_id: teacherId,
      title: 'Quiz Kimia Dasar - Atom dan Molekul',
      description: 'Quiz tentang struktur atom dan molekul',
      time_limit: 30,
      total_questions: 5,
      is_active: true
    });
    
    const quiz2 = await db.createQuiz({
      course_id: course1.id,
      teacher_id: teacherId,
      title: 'Quiz Kimia Dasar - Tabel Periodik',
      description: 'Quiz tentang tabel periodik unsur',
      time_limit: 25,
      total_questions: 5,
      is_active: true
    });
    
    const quiz3 = await db.createQuiz({
      course_id: course2.id,
      teacher_id: teacherId,
      title: 'Quiz Kimia Organik - Hidrokarbon',
      description: 'Quiz tentang senyawa hidrokarbon',
      time_limit: 40,
      total_questions: 5,
      is_active: true
    });
    
    console.log('✅ Default quizzes created');

    // =============================================
    // 4. CREATE QUIZ QUESTIONS FOR QUIZ 1
    // =============================================
    console.log('\n❓ Creating quiz questions...');
    
    const quiz1Questions = [
      {
        quiz_id: quiz1.id,
        question_text: 'Partikel terkecil dari suatu unsur yang masih memiliki sifat unsur tersebut disebut?',
        option_a: 'Molekul',
        option_b: 'Atom',
        option_c: 'Ion',
        option_d: 'Elektron',
        correct_answer: 'b',
        points: 10,
        order_number: 1
      },
      {
        quiz_id: quiz1.id,
        question_text: 'Jumlah proton dalam inti atom menentukan?',
        option_a: 'Nomor massa',
        option_b: 'Nomor atom',
        option_c: 'Massa atom',
        option_d: 'Jumlah neutron',
        correct_answer: 'b',
        points: 10,
        order_number: 2
      },
      {
        quiz_id: quiz1.id,
        question_text: 'Partikel subatomik yang bermuatan negatif adalah?',
        option_a: 'Proton',
        option_b: 'Neutron',
        option_c: 'Elektron',
        option_d: 'Inti atom',
        correct_answer: 'c',
        points: 10,
        order_number: 3
      },
      {
        quiz_id: quiz1.id,
        question_text: 'Dua atom atau lebih yang berikatan membentuk?',
        option_a: 'Ion',
        option_b: 'Molekul',
        option_c: 'Unsur',
        option_d: 'Senyawa kompleks',
        correct_answer: 'b',
        points: 10,
        order_number: 4
      },
      {
        quiz_id: quiz1.id,
        question_text: 'Isotop adalah atom-atom dari unsur yang sama dengan jumlah ... berbeda',
        option_a: 'Proton',
        option_b: 'Elektron',
        option_c: 'Neutron',
        option_d: 'Nomor atom',
        correct_answer: 'c',
        points: 10,
        order_number: 5
      }
    ];

    for (const question of quiz1Questions) {
      await db.createQuizQuestion(question);
    }
    
    console.log('✅ Quiz questions created');

    // =============================================
    // 5. CREATE DEFAULT STUDENT ACCOUNT
    // =============================================
    console.log('\n👨‍🎓 Creating default student account...');
    
    const studentEmail = 'murid@queez.com';
    const studentPassword = 'queez2521';
    
    const { data: studentAuth, error: studentAuthError } = await supabase.auth.admin.createUser({
      email: studentEmail,
      password: studentPassword,
      email_confirm: true,
      user_metadata: {
        name: 'Murid Queez',
        role: 'student',
        institution: 'SMA Negeri 1 Jakarta',
        level: 'X'
      }
    });

    if (studentAuthError) {
      console.log('Student account might already exist:', studentAuthError.message);
    } else {
      const studentId = studentAuth.user.id;

      // Create user record
      await db.createUser({
        id: studentId,
        name: 'Murid Queez',
        email: studentEmail,
        role: 'student',
        institution: 'SMA Negeri 1 Jakarta',
        level: 'X'
      });

      // Create student record
      await db.createStudent({
        user_id: studentId,
        total_points: 0,
        level: 1
      });

      // Enroll in both courses
      await db.enrollStudent(course1.id, studentId);
      await db.enrollStudent(course2.id, studentId);

      console.log('✅ Student account created and stored in Supabase');
      console.log('   Email: murid@queez.com');
      console.log('   Password: queez2521');
    }

    // =============================================
    // 6. CREATE SAMPLE ASSIGNMENTS
    // =============================================
    console.log('\n📋 Creating sample assignments...');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    await db.createAssignment({
      course_id: course1.id,
      teacher_id: teacherId,
      title: 'Laporan Praktikum - Reaksi Kimia',
      description: 'Buat laporan praktikum tentang reaksi kimia sederhana',
      due_date: tomorrow.toISOString(),
      max_points: 100
    });

    await db.createAssignment({
      course_id: course2.id,
      teacher_id: teacherId,
      title: 'Essay - Senyawa Organik dalam Kehidupan',
      description: 'Tulis essay tentang peran senyawa organik dalam kehidupan sehari-hari',
      due_date: nextWeek.toISOString(),
      max_points: 100
    });

    console.log('✅ Sample assignments created');

    console.log('\n✨ Default accounts setup completed!');
    console.log('\n═══════════════════════════════════════');
    console.log('📧 DEFAULT LOGIN CREDENTIALS');
    console.log('═══════════════════════════════════════');
    console.log('👨‍🏫 TEACHER ACCOUNT:');
    console.log('   Email: guru@queez.com');
    console.log('   Password: queez2521');
    console.log('');
    console.log('👨‍🎓 STUDENT ACCOUNT:');
    console.log('   Email: murid@queez.com');
    console.log('   Password: queez2521');
    console.log('═══════════════════════════════════════');

  } catch (error: any) {
    console.error('❌ Setup error:', error);
    throw error;
  }
}