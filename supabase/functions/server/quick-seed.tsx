// Quick seed - Create accounts directly without checking
import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

export async function quickSeed() {
  console.log('🚀 Quick Seed Started...');
  const results = { teacher: null, student: null, errors: [] };

  // =============================================
  // CREATE TEACHER
  // =============================================
  try {
    console.log('👨‍🏫 Creating teacher: guru@queez.com');
    
    // Check if user already exists in auth
    const { data: { users } } = await supabase.auth.admin.listUsers();
    let teacherAuth = users.find(u => u.email === 'guru@queez.com');
    let teacherId = null;

    if (teacherAuth) {
      // User exists, update password to ensure it's "queez2521"
      console.log('⚠️ Teacher already exists in auth, updating password...');
      teacherId = teacherAuth.id;
      
      const { data: updateData, error: updateError } = await supabase.auth.admin.updateUserById(
        teacherId,
        { 
          password: 'queez2521',
          email_confirm: true,
          user_metadata: {
            name: 'Guru Queez',
            role: 'teacher'
          }
        }
      );
      
      if (updateError) {
        console.error('❌ Failed to update teacher password:', updateError.message);
        results.errors.push(`Teacher password update: ${updateError.message}`);
      } else {
        console.log('✅ Teacher password updated to: queez2521');
      }
    } else {
      // User doesn't exist, create new
      console.log('Creating new teacher auth user...');
      const { data: createData, error: createError } = await supabase.auth.admin.createUser({
        email: 'guru@queez.com',
        password: 'queez2521',
        email_confirm: true,
        user_metadata: {
          name: 'Guru Queez',
          role: 'teacher'
        }
      });

      if (createError) {
        console.error('❌ Teacher auth creation error:', createError.message);
        results.errors.push(`Teacher auth: ${createError.message}`);
      } else if (createData) {
        teacherId = createData.user.id;
        console.log('✅ Teacher auth created:', teacherId);
      }
    }

    // Insert into users table
    if (teacherId) {
      console.log('📝 Inserting teacher into users table...');
      const { data: userData, error: userError } = await supabase
        .from('users')
        .upsert({
          id: teacherId,
          name: 'Guru Queez',
          email: 'guru@queez.com',
          role: 'teacher',
          institution: 'SMA Negeri 1 Jakarta',
          subject: 'Kimia',
          phone: '081234567890',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'id'
        })
        .select();

      if (userError) {
        console.error('❌ Teacher users table error:', userError);
        results.errors.push(`Teacher users: ${userError.message}`);
      } else {
        console.log('✅ Teacher inserted into users table');
        results.teacher = userData;
      }

      // Insert into teachers table
      console.log('📝 Inserting into teachers table...');
      const { data: teacherData, error: teacherTableError } = await supabase
        .from('teachers')
        .upsert({
          user_id: teacherId,
          bio: 'Guru default Queez Learning Platform',
          school_name: 'SMA Negeri 1 Jakarta',
          total_students: 0,
          created_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        })
        .select();

      if (teacherTableError) {
        console.error('❌ Teachers table error:', teacherTableError);
        results.errors.push(`Teachers table: ${teacherTableError.message}`);
      } else {
        console.log('✅ Teacher inserted into teachers table');
      }
    }
  } catch (e: any) {
    console.error('❌ Teacher setup exception:', e);
    results.errors.push(`Teacher exception: ${e.message}`);
  }

  // =============================================
  // CREATE STUDENT
  // =============================================
  try {
    console.log('\n👨‍🎓 Creating student: murid@queez.com');
    
    // Check if user already exists in auth
    const { data: { users } } = await supabase.auth.admin.listUsers();
    let studentAuth = users.find(u => u.email === 'murid@queez.com');
    let studentId = null;

    if (studentAuth) {
      // User exists, update password to ensure it's "queez2521"
      console.log('⚠️ Student already exists in auth, updating password...');
      studentId = studentAuth.id;
      
      const { data: updateData, error: updateError } = await supabase.auth.admin.updateUserById(
        studentId,
        { 
          password: 'queez2521',
          email_confirm: true,
          user_metadata: {
            name: 'Murid Queez',
            role: 'student'
          }
        }
      );
      
      if (updateError) {
        console.error('❌ Failed to update student password:', updateError.message);
        results.errors.push(`Student password update: ${updateError.message}`);
      } else {
        console.log('✅ Student password updated to: queez2521');
      }
    } else {
      // User doesn't exist, create new
      console.log('Creating new student auth user...');
      const { data: createData, error: createError } = await supabase.auth.admin.createUser({
        email: 'murid@queez.com',
        password: 'queez2521',
        email_confirm: true,
        user_metadata: {
          name: 'Murid Queez',
          role: 'student'
        }
      });

      if (createError) {
        console.error('❌ Student auth creation error:', createError.message);
        results.errors.push(`Student auth: ${createError.message}`);
      } else if (createData) {
        studentId = createData.user.id;
        console.log('✅ Student auth created:', studentId);
      }
    }

    // Insert into users table
    if (studentId) {
      console.log('📝 Inserting student into users table...');
      const { data: userData, error: userError } = await supabase
        .from('users')
        .upsert({
          id: studentId,
          name: 'Murid Queez',
          email: 'murid@queez.com',
          role: 'student',
          institution: 'SMA Negeri 1 Jakarta',
          level: 'X',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'id'
        })
        .select();

      if (userError) {
        console.error('❌ Student users table error:', userError);
        results.errors.push(`Student users: ${userError.message}`);
      } else {
        console.log('✅ Student inserted into users table');
        results.student = userData;
      }

      // Insert into students table
      console.log('📝 Inserting into students table...');
      const { data: studentData, error: studentTableError } = await supabase
        .from('students')
        .upsert({
          user_id: studentId,
          total_points: 0,
          level: 1,
          created_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        })
        .select();

      if (studentTableError) {
        console.error('❌ Students table error:', studentTableError);
        results.errors.push(`Students table: ${studentTableError.message}`);
      } else {
        console.log('✅ Student inserted into students table');
      }
    }
  } catch (e: any) {
    console.error('❌ Student setup exception:', e);
    results.errors.push(`Student exception: ${e.message}`);
  }

  console.log('\n✨ Quick Seed Completed!');
  console.log('Results:', JSON.stringify(results, null, 2));

  return {
    success: results.errors.length === 0,
    message: results.errors.length === 0 
      ? 'Accounts created/updated with password: queez2521. Data synced to database tables.' 
      : 'Some errors occurred but accounts may be partially set up',
    results,
    errors: results.errors,
    credentials: {
      teacher: 'guru@queez.com / queez2521',
      student: 'murid@queez.com / queez2521'
    },
    important: 'Password has been set/updated to: queez2521 for both accounts'
  };
}