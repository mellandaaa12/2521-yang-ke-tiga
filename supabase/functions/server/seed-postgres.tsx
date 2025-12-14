// Seed default accounts untuk Queez Learning Platform
// Creates 1 default teacher and 1 default student account automatically
// These are permanent accounts stored in Supabase Auth + PostgreSQL Tables

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

export async function seedPostgresData() {
  console.log('🌱 Creating default accounts in PostgreSQL...');

  try {
    // =============================================
    // 1. CREATE/UPDATE DEFAULT TEACHER ACCOUNT
    // =============================================
    console.log('\n👨‍🏫 Setting up default teacher account...');
    
    const teacherEmail = 'guru@queez.com';
    const teacherPassword = 'queez2521';
    
    // Check if teacher already exists in Auth
    const { data: { users } } = await supabase.auth.admin.listUsers();
    let teacherAuth = users.find(u => u.email === teacherEmail);
    let teacherId: string;

    if (teacherAuth) {
      console.log('✅ Teacher exists in Auth, updating password...');
      teacherId = teacherAuth.id;
      
      // Update password to ensure it's correct
      await supabase.auth.admin.updateUserById(teacherId, {
        password: teacherPassword,
        email_confirm: true,
        user_metadata: {
          name: 'Guru Queez',
          role: 'teacher',
          institution: 'SMA Negeri 1 Jakarta',
          subject: 'Kimia'
        }
      });
      
      console.log('✅ Teacher password updated to queez2521');
    } else {
      console.log('Creating new teacher in Auth...');
      
      // Create teacher in Supabase Auth
      const { data: newTeacher, error: teacherAuthError } = await supabase.auth.admin.createUser({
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
        console.log('Teacher auth error:', teacherAuthError.message);
        throw teacherAuthError;
      }

      teacherId = newTeacher.user.id;
      console.log('✅ Teacher created in Auth');
    }
    
    // Check if teacher exists in database
    const { data: existingTeacher } = await supabase
      .from('users')
      .select('*')
      .eq('id', teacherId)
      .single();

    if (existingTeacher) {
      console.log('✅ Teacher already exists in database, updating...');
      
      // Update existing user
      await supabase
        .from('users')
        .update({
          name: 'Guru Queez',
          email: teacherEmail,
          role: 'teacher',
          institution: 'SMA Negeri 1 Jakarta',
          subject: 'Kimia',
          phone: '081234567890',
          updated_at: new Date().toISOString()
        })
        .eq('id', teacherId);
    } else {
      console.log('Inserting teacher into database...');
      
      // Insert into users table
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: teacherId,
          name: 'Guru Queez',
          email: teacherEmail,
          role: 'teacher',
          institution: 'SMA Negeri 1 Jakarta',
          subject: 'Kimia',
          phone: '081234567890',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (userError) {
        console.log('User insert error:', userError);
        throw userError;
      }
      
      console.log('✅ Teacher inserted into users table');
    }
    
    // Check if teacher exists in teachers table
    const { data: existingTeacherData } = await supabase
      .from('teachers')
      .select('*')
      .eq('user_id', teacherId)
      .single();
    
    if (!existingTeacherData) {
      // Insert into teachers table
      const { error: teacherError } = await supabase
        .from('teachers')
        .insert({
          user_id: teacherId,
          bio: 'Guru default Queez Learning Platform. Spesialis Kimia dengan pengalaman mengajar 10+ tahun.',
          school_name: 'SMA Negeri 1 Jakarta',
          total_students: 0,
          created_at: new Date().toISOString()
        });

      if (teacherError) {
        console.log('Teacher insert error:', teacherError);
        throw teacherError;
      }
      
      console.log('✅ Teacher inserted into teachers table');
    } else {
      console.log('✅ Teacher already in teachers table');
    }
    
    console.log('✅ Teacher account setup complete');
    console.log('   Email: guru@queez.com');
    console.log('   Password: queez2521');

    // =============================================
    // 2. CREATE DEFAULT COURSES
    // =============================================
    console.log('\n📚 Creating default courses...');
    
    const { data: courses, error: courseError } = await supabase
      .from('courses')
      .insert([
        {
          teacher_id: teacherId,
          title: 'Kimia Dasar',
          description: 'Memahami konsep dasar kimia: atom, molekul, ikatan kimia, dan reaksi kimia. Cocok untuk pemula yang ingin menguasai fondasi ilmu kimia.',
          class_code: 'KIM001',
          is_active: true,
          created_at: new Date().toISOString()
        },
        {
          teacher_id: teacherId,
          title: 'Kimia Organik',
          description: 'Mempelajari senyawa karbon, struktur organik, dan reaksi organik. Memahami hidrokarbon, alkohol, dan senyawa organik dalam kehidupan.',
          class_code: 'KIM002',
          is_active: true,
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (courseError) {
      console.log('Course insert error:', courseError);
      throw courseError;
    }
    
    const course1 = courses[0];
    const course2 = courses[1];
    
    console.log('✅ Default courses created');

    // =============================================
    // 3. CREATE DEFAULT QUIZZES
    // =============================================
    console.log('\n📝 Creating default quizzes...');
    
    const { data: quizzes, error: quizError } = await supabase
      .from('quizzes')
      .insert([
        {
          course_id: course1.id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Dasar - Atom dan Molekul',
          description: 'Quiz tentang struktur atom, partikel subatomik, dan pembentukan molekul',
          time_limit: 30,
          total_questions: 5,
          is_active: true,
          created_at: new Date().toISOString()
        },
        {
          course_id: course1.id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Dasar - Tabel Periodik',
          description: 'Quiz tentang tabel periodik unsur, golongan, dan periode',
          time_limit: 25,
          total_questions: 5,
          is_active: true,
          created_at: new Date().toISOString()
        },
        {
          course_id: course2.id,
          teacher_id: teacherId,
          title: 'Quiz Kimia Organik - Hidrokarbon',
          description: 'Quiz tentang senyawa hidrokarbon, alkana, alkena, dan alkuna',
          time_limit: 40,
          total_questions: 5,
          is_active: true,
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (quizError) {
      console.log('Quiz insert error:', quizError);
      throw quizError;
    }
    
    const quiz1 = quizzes[0];
    
    console.log('✅ Default quizzes created');

    // =============================================
    // 4. CREATE QUIZ QUESTIONS FOR QUIZ 1
    // =============================================
    console.log('\n❓ Creating quiz questions...');
    
    const { error: questionError } = await supabase
      .from('quiz_questions')
      .insert([
        {
          quiz_id: quiz1.id,
          question_text: 'Partikel terkecil dari suatu unsur yang masih memiliki sifat unsur tersebut disebut?',
          option_a: 'Molekul',
          option_b: 'Atom',
          option_c: 'Ion',
          option_d: 'Elektron',
          correct_answer: 'B',
          points: 10,
          order_number: 1,
          created_at: new Date().toISOString()
        },
        {
          quiz_id: quiz1.id,
          question_text: 'Jumlah proton dalam inti atom menentukan?',
          option_a: 'Nomor massa',
          option_b: 'Nomor atom',
          option_c: 'Massa atom',
          option_d: 'Jumlah neutron',
          correct_answer: 'B',
          points: 10,
          order_number: 2,
          created_at: new Date().toISOString()
        },
        {
          quiz_id: quiz1.id,
          question_text: 'Partikel subatomik yang bermuatan negatif adalah?',
          option_a: 'Proton',
          option_b: 'Neutron',
          option_c: 'Elektron',
          option_d: 'Inti atom',
          correct_answer: 'C',
          points: 10,
          order_number: 3,
          created_at: new Date().toISOString()
        },
        {
          quiz_id: quiz1.id,
          question_text: 'Dua atom atau lebih yang berikatan membentuk?',
          option_a: 'Ion',
          option_b: 'Molekul',
          option_c: 'Unsur',
          option_d: 'Senyawa kompleks',
          correct_answer: 'B',
          points: 10,
          order_number: 4,
          created_at: new Date().toISOString()
        },
        {
          quiz_id: quiz1.id,
          question_text: 'Isotop adalah atom-atom dari unsur yang sama dengan jumlah ... berbeda',
          option_a: 'Proton',
          option_b: 'Elektron',
          option_c: 'Neutron',
          option_d: 'Nomor atom',
          correct_answer: 'C',
          points: 10,
          order_number: 5,
          created_at: new Date().toISOString()
        }
      ]);

    if (questionError) {
      console.log('Question insert error:', questionError);
      throw questionError;
    }
    
    console.log('✅ Quiz questions created');

    // =============================================
    // 5. CREATE/UPDATE DEFAULT STUDENT ACCOUNT
    // =============================================
    console.log('\n👨‍🎓 Setting up default student account...');
    
    const studentEmail = 'murid@queez.com';
    const studentPassword = 'queez2521';
    
    // Check if student already exists in Auth
    let studentAuth = users.find(u => u.email === studentEmail);
    let studentId: string;

    if (studentAuth) {
      console.log('✅ Student exists in Auth, updating password...');
      studentId = studentAuth.id;
      
      // Update password to ensure it's correct
      await supabase.auth.admin.updateUserById(studentId, {
        password: studentPassword,
        email_confirm: true,
        user_metadata: {
          name: 'Murid Queez',
          role: 'student',
          institution: 'SMA Negeri 1 Jakarta',
          level: 'X'
        }
      });
      
      console.log('✅ Student password updated to queez2521');
    } else {
      console.log('Creating new student in Auth...');
      
      const { data: newStudent, error: studentAuthError } = await supabase.auth.admin.createUser({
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
        console.log('Student auth error:', studentAuthError.message);
        throw studentAuthError;
      }

      studentId = newStudent.user.id;
      console.log('✅ Student created in Auth');
    }
    
    // Check if student exists in database
    const { data: existingStudent } = await supabase
      .from('users')
      .select('*')
      .eq('id', studentId)
      .single();

    if (existingStudent) {
      console.log('✅ Student already exists in database, updating...');
      
      // Update existing user
      await supabase
        .from('users')
        .update({
          name: 'Murid Queez',
          email: studentEmail,
          role: 'student',
          institution: 'SMA Negeri 1 Jakarta',
          level: 'X',
          updated_at: new Date().toISOString()
        })
        .eq('id', studentId);
    } else {
      console.log('Inserting student into database...');
      
      // Insert into users table
      await supabase
        .from('users')
        .insert({
          id: studentId,
          name: 'Murid Queez',
          email: studentEmail,
          role: 'student',
          institution: 'SMA Negeri 1 Jakarta',
          level: 'X',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      
      console.log('✅ Student inserted into users table');
    }
    
    // Check if student exists in students table
    const { data: existingStudentData } = await supabase
      .from('students')
      .select('*')
      .eq('user_id', studentId)
      .single();

    if (!existingStudentData) {
      // Insert into students table
      await supabase
        .from('students')
        .insert({
          user_id: studentId,
          total_points: 0,
          level: 1,
          created_at: new Date().toISOString()
        });
      
      console.log('✅ Student inserted into students table');
    } else {
      console.log('✅ Student already in students table');
    }

    // Enroll student in both courses if not already enrolled
    const { data: existingEnrollments } = await supabase
      .from('course_enrollments')
      .select('course_id')
      .eq('student_id', studentId);
    
    const enrolledCourseIds = existingEnrollments?.map(e => e.course_id) || [];
    
    if (!enrolledCourseIds.includes(course1.id)) {
      await supabase
        .from('course_enrollments')
        .insert({
          course_id: course1.id,
          student_id: studentId,
          enrolled_at: new Date().toISOString()
        });
      console.log('✅ Student enrolled in Kimia Dasar');
    }
    
    if (!enrolledCourseIds.includes(course2.id)) {
      await supabase
        .from('course_enrollments')
        .insert({
          course_id: course2.id,
          student_id: studentId,
          enrolled_at: new Date().toISOString()
        });
      console.log('✅ Student enrolled in Kimia Organik');
    }

    console.log('✅ Student account setup complete');
    console.log('   Email: murid@queez.com');
    console.log('   Password: queez2521');

    // =============================================
    // 6. CREATE SAMPLE ASSIGNMENTS
    // =============================================
    console.log('\n📋 Creating sample assignments...');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    await supabase
      .from('assignments')
      .insert([
        {
          course_id: course1.id,
          teacher_id: teacherId,
          title: 'Laporan Praktikum - Reaksi Kimia',
          description: 'Buat laporan praktikum tentang reaksi kimia sederhana yang telah dilakukan. Include hasil observasi, analisis, dan kesimpulan.',
          due_date: tomorrow.toISOString(),
          max_points: 100,
          created_at: new Date().toISOString()
        },
        {
          course_id: course2.id,
          teacher_id: teacherId,
          title: 'Essay - Senyawa Organik dalam Kehidupan',
          description: 'Tulis essay 500-750 kata tentang peran senyawa organik dalam kehidupan sehari-hari. Berikan minimal 5 contoh konkret.',
          due_date: nextWeek.toISOString(),
          max_points: 100,
          created_at: new Date().toISOString()
        }
      ]);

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