// Supabase Service untuk Queez Learning Platform
// Direct connection ke Supabase Database

import { supabaseClient, isSupabaseConfigured } from '../utils/supabase/client';
import type {
  User,
  Class,
  Material,
  Quiz,
  Question,
  QuizSubmission,
  Note,
  Todo,
  Notification
} from './localStorage';

 const supabase = supabaseClient;

// Export supabase client for direct use
export { supabase, isSupabaseConfigured };

// ============================================
// STORAGE OPERATIONS - OPTIMIZED WITH CACHING
// ============================================

// Cache untuk bucket check - tidak perlu check setiap kali
let bucketCheckCache: { [key: string]: boolean } = {};

/**
 * Ensure storage bucket exists, create if not (WITH CACHING)
 */
export const ensureStorageBucket = async (bucketName: string = 'files'): Promise<boolean> => {
  if (!supabase) {
    console.warn('⚠️ Supabase not configured, skipping bucket check');
    return false;
  }

  // Check cache first - FAST!
  if (bucketCheckCache[bucketName] === true) {
    console.log('✅ Bucket check skipped (cached):', bucketName);
    return true;
  }

  try {
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('❌ Error listing buckets:', listError);
      return false;
    }

    const bucketExists = buckets?.some((b: any) => b.name === bucketName);
    
    if (bucketExists) {
      console.log('✅ Storage bucket exists:', bucketName);
      bucketCheckCache[bucketName] = true; // Cache it!
      return true;
    }

    // Create bucket if not exists
    console.log('📦 Creating storage bucket:', bucketName);
    const { data: newBucket, error: createError } = await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 10485760 // 10 MB
    });

    if (createError) {
      console.error('❌ Error creating bucket:', createError);
      console.error(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  AUTO-CREATE BUCKET FAILED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Aplikasi tidak dapat membuat bucket secara otomatis.
Silakan buat bucket '${bucketName}' secara manual.

🛠️  LANGKAH MANUAL:
1. Login ke Supabase Dashboard
2. Buka Storage → New bucket
3. Name: ${bucketName}
4. Public: ✅ CENTANG
5. File size limit: 10 MB

📖 Panduan lengkap: /SUPABASE_STORAGE_SETUP.md
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      `);
      return false;
    }

    console.log('✅ Storage bucket created successfully:', bucketName);
    bucketCheckCache[bucketName] = true; // Cache it!
    return true;
  } catch (error) {
    console.error('❌ Error in ensureStorageBucket:', error);
    return false;
  }
};

/**
 * Upload file to Supabase Storage with timeout and optimization
 * NOTE: Bucket must exist beforehand - we cannot create buckets due to RLS
 */
export const uploadFileToStorage = async (
  file: File, 
  path: string,
  bucketName: string = 'files'
): Promise<{ url: string | null; error: any }> => {
  if (!supabase) {
    return { url: null, error: new Error('Supabase not configured') };
  }

  try {
    console.log('📤 Upload details:', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      path: path,
      bucket: bucketName
    });

    // IMPORTANT: Ensure bucket exists before upload
    console.log('🔍 Checking if bucket exists:', bucketName);
    const bucketExists = await ensureStorageBucket(bucketName);
    
    if (!bucketExists) {
      const errorMessage = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ SUPABASE STORAGE BUCKET NOT FOUND
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Bucket '${bucketName}' tidak ditemukan di Supabase Storage.

📋 CARA MEMPERBAIKI:

1. Buka Supabase Dashboard: https://app.supabase.com
2. Pilih project Anda
3. Klik "Storage" di sidebar
4. Klik "New bucket"
5. Buat bucket dengan nama: "${bucketName}"
6. Settings:
   - Public bucket: ✅ (CENTANG)
   - File size limit: 10 MB

📖 Lihat panduan lengkap di: /SUPABASE_STORAGE_SETUP.md

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      `.trim();
      
      console.error(errorMessage);
      
      return { 
        url: null, 
        error: new Error(`Bucket '${bucketName}' tidak ditemukan. Silakan buat bucket di Supabase Dashboard terlebih dahulu. (Lihat: SUPABASE_STORAGE_SETUP.md)`) 
      };
    }
    
    console.log('✅ Bucket verified:', bucketName);

    // Upload dengan timeout 8 detik (lebih cepat!)
    console.log('⏱️ Starting upload with 8s timeout...');
    
    const uploadPromise = supabase.storage
      .from(bucketName)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true // Changed to true to allow re-upload if exists
      });

    const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) => {
      setTimeout(() => resolve({ data: null, error: new Error('Upload timeout - using fallback') }), 8000);
    });

    const result = await Promise.race([uploadPromise, timeoutPromise]);
    const { data, error } = result;

    if (error) {
      console.error('❌ Supabase upload error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return { url: null, error };
    }

    if (!data || !data.path) {
      console.error('❌ Upload succeeded but no data returned');
      return { url: null, error: new Error('No data returned from upload') };
    }

    console.log('✅ Upload successful! Path:', data.path);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    if (!urlData || !urlData.publicUrl) {
      console.error('❌ Failed to get public URL');
      return { url: null, error: new Error('Failed to get public URL') };
    }

    console.log('✅ Public URL obtained:', urlData.publicUrl);
    
    // Verify the file is accessible by checking the URL
    try {
      const response = await fetch(urlData.publicUrl, { method: 'HEAD' });
      console.log('✅ File accessibility check:', response.ok ? 'ACCESSIBLE' : 'NOT ACCESSIBLE');
      console.log('   Status:', response.status);
      console.log('   Content-Type:', response.headers.get('content-type'));
      console.log('   Content-Length:', response.headers.get('content-length'));

      if (!response.ok) {
        // Don't treat inaccessibility as a hard failure. The file was uploaded
        // successfully to Supabase and a public URL exists. Some Supabase
        // configurations or propagation delays can make the URL temporarily
        // return non-OK. Return the public URL but log a warning so the UI
        // can still use the URL (preview may fail until accessible).
        console.warn('⚠️ File uploaded but returned non-OK on HEAD. Returning public URL anyway.');
      }
    } catch (verifyError) {
      // If verification fails (network/CORS), don't block the upload result.
      console.warn('⚠️ Error verifying file accessibility (ignored):', verifyError);
    }

    return { url: urlData.publicUrl, error: null };
  } catch (error: any) {
    console.error('❌ Upload error:', error);
    console.error('Error stack:', error.stack);
    return { url: null, error };
  }
};

// ============================================
// USER OPERATIONS
// ============================================

export const createUser = async (user: User): Promise<User | null> => {
  try {
    console.log('🔐 Creating Supabase Auth user first...');

    // Step 1: Create Supabase Auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: user.email,
      password: user.password,
      options: {
        data: {
          name: user.name,
          role: user.role,
          avatar: user.avatar,
          phone: user.phone,
          address: user.address
        }
      }
    });

    if (authError) {
      console.error('❌ Supabase Auth signup error:', authError);
      throw authError;
    }

    if (!authData.user) {
      console.error('❌ No auth user returned from signup');
      throw new Error('Failed to create auth user');
    }

    console.log('✅ Supabase Auth user created:', authData.user.id);

    // Step 2: Insert user data into public.users table
    console.log('📝 Inserting user data into public.users table...');
    const { data, error } = await supabase
      .from('users')
      .insert({
        id: authData.user.id, // Use the auth user ID
        email: user.email,
        password: user.password, // Still store password for backward compatibility
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        address: user.address,
        created_at: user.createdAt
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error inserting into users table:', error);
      // If inserting into users table fails, we should clean up the auth user
      // But for now, let's just throw the error
      throw error;
    }

    console.log('✅ User data inserted into public.users table');
    return data ? mapUserFromDB(data) : null;
  } catch (error) {
    console.error('❌ Error creating user:', error);
    return null;
  }
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get user by email');
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) throw error;
    return data ? mapUserFromDB(data) : null;
  } catch (error) {
    console.error('Error getting user by email:', error);
    return null;
  }
};

export const getUserById = async (id: string): Promise<User | null> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get user by id');
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? mapUserFromDB(data) : null;
  } catch (error) {
    console.error('Error getting user by id:', error);
    return null;
  }
};

/**
 * OPTIMIZED: Batch fetch multiple users by IDs to reduce API calls
 * This replaces individual getUserById calls in loops
 */
export const getUsersByIds = async (ids: string[]): Promise<User[]> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get users by ids');
      return [];
    }

    if (ids.length === 0) return [];

    console.log(`🔄 Batch fetching ${ids.length} users...`);

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .in('id', ids);

    if (error) throw error;

    console.log(`✅ Successfully fetched ${data?.length || 0} users`);
    return data ? data.map(mapUserFromDB) : [];
  } catch (error) {
    console.error('Error batch getting users by ids:', error);
    return [];
  }
};

export const getAllStudents = async (): Promise<User[]> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'student');

    if (error) throw error;
    return data ? data.map(mapUserFromDB) : [];
  } catch (error) {
    console.error('Error getting all students:', error);
    return [];
  }
};

export const updateUser = async (id: string, updates: Partial<User>): Promise<User | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({
        name: updates.name,
        avatar: updates.avatar,
        phone: updates.phone,
        address: updates.address
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data ? mapUserFromDB(data) : null;
  } catch (error) {
    console.error('Error updating user:', error);
    return null;
  }
};

// ============================================
// CLASS OPERATIONS
// ============================================

export const createClass = async (classData: Class): Promise<Class | null> => {
  try {
    // Insert class
    const { data: classResult, error: classError } = await supabase
      .from('classes')
      .insert({
        id: classData.id,
        name: classData.name,
        description: classData.description,
        code: classData.code,
        teacher_id: classData.teacherId,
        created_at: classData.createdAt
      })
      .select()
      .single();

    if (classError) throw classError;

    // Insert class students
    if (classData.studentIds.length > 0) {
      const studentRecords = classData.studentIds.map(studentId => ({
        class_id: classData.id,
        student_id: studentId
      }));

      const { error: studentsError } = await supabase
        .from('class_students')
        .insert(studentRecords);

      if (studentsError) throw studentsError;
    }

    return classResult ? mapClassFromDB(classResult, classData.studentIds) : null;
  } catch (error) {
    console.error('Error creating class:', error);
    return null;
  }
};

export const getClassesByTeacher = async (teacherId: string): Promise<Class[]> => {
  try {
    const { data: classes, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('teacher_id', teacherId);

    if (classError) throw classError;

    // Get students for each class
    const classesWithStudents = await Promise.all(
      (classes || []).map(async (classData: any) => {
        const { data: students } = await supabase
          .from('class_students')
          .select('student_id')
          .eq('class_id', classData.id);

        const studentIds = students?.map((s: any) => s.student_id) || [];
        return mapClassFromDB(classData, studentIds);
      })
    );

    return classesWithStudents;
  } catch (error) {
    console.error('Error getting classes by teacher:', error);
    return [];
  }
};

export const getClassesByStudent = async (studentId: string): Promise<Class[]> => {
  try {
    const { data: classStudents, error } = await supabase
      .from('class_students')
      .select('class_id')
      .eq('student_id', studentId);

    if (error) throw error;

    const classIds = classStudents?.map((cs: any) => cs.class_id) || [];
    
    if (classIds.length === 0) return [];

    const { data: classes } = await supabase
      .from('classes')
      .select('*')
      .in('id', classIds);

    // Get students, materials count, and active quizzes count for each class
    const classesWithStudents = await Promise.all(
      (classes || []).map(async (classData: any) => {
        // Get students
        const { data: students } = await supabase
          .from('class_students')
          .select('student_id')
          .eq('class_id', classData.id);

        // Get materials count
        const { count: materialsCount } = await supabase
          .from('materials')
          .select('*', { count: 'exact', head: true })
          .eq('class_id', classData.id);

        // Get active quizzes count
        const { count: activeQuizzesCount } = await supabase
          .from('quizzes')
          .select('*', { count: 'exact', head: true })
          .eq('class_id', classData.id)
          .eq('is_active', true);

        // Get teacher info
        const { data: teacherData } = await supabase
          .from('users')
          .select('name')
          .eq('id', classData.teacher_id)
          .single();

        const studentIds = students?.map((s: any) => s.student_id) || [];

        return {
          ...mapClassFromDB(classData, studentIds),
          materialsCount: materialsCount || 0,
          activeQuizzesCount: activeQuizzesCount || 0,
          teacherName: teacherData?.name || 'Unknown Teacher'
        };
      })
    );

    return classesWithStudents;
  } catch (error) {
    console.error('Error getting classes by student:', error);
    return [];
  }
};

export const getClassById = async (id: string): Promise<Class | null> => {
  try {
    // Guard check - Supabase must be configured
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get class by id');
      return null;
    }

    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', id)
      .single();

    if (classError) throw classError;

    const { data: students } = await supabase
      .from('class_students')
      .select('student_id')
      .eq('class_id', id);

    const studentIds = students?.map((s: any) => s.student_id) || [];
    return classData ? mapClassFromDB(classData, studentIds) : null;
  } catch (error) {
    console.error('Error getting class by id:', error);
    return null;
  }
};

export const addStudentToClass = async (classId: string, studentId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('class_students')
      .insert({
        class_id: classId,
        student_id: studentId
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error adding student to class:', error);
    return false;
  }
};

export const getClassByCode = async (code: string): Promise<Class | null> => {
  try {
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('code', code)
      .single();

    if (classError) throw classError;

    const { data: students } = await supabase
      .from('class_students')
      .select('student_id')
      .eq('class_id', classData.id);

    const studentIds = students?.map((s: { student_id: string }) => s.student_id) || [];
    return classData ? mapClassFromDB(classData, studentIds) : null;
  } catch (error) {
    console.error('Error getting class by code:', error);
    return null;
  }
};

// ============================================
// MATERIAL OPERATIONS
// ============================================

export const createMaterial = async (material: Material): Promise<Material | null> => {
  try {
    const { data, error } = await supabase
      .from('materials')
      .insert({
        id: material.id,
        class_id: material.classId,
        teacher_id: material.teacherId,
        title: material.title,
        description: material.description,
        content: material.content,
        file_url: material.fileUrl,
        file_type: material.fileType,
        created_at: material.createdAt
      })
      .select()
      .single();

    if (error) throw error;
    return data ? mapMaterialFromDB(data) : null;
  } catch (error) {
    console.error('Error creating material:', error);
    return null;
  }
};

export const getMaterialsByClass = async (classId: string): Promise<Material[]> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get materials by class');
      return [];
    }

    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('class_id', classId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ? data.map((material: any) => mapMaterialFromDB(material)) : [];
  } catch (error) {
    console.error('Error getting materials by class:', error);
    return [];
  }
};

export const getMaterialById = async (id: string): Promise<Material | null> => {
  try {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? mapMaterialFromDB(data) : null;
  } catch (error) {
    console.error('Error getting material by id:', error);
    return null;
  }
};

export const updateMaterial = async (id: string, updates: Partial<Material>): Promise<Material | null> => {
  try {
    const { data, error } = await supabase
      .from('materials')
      .update({
        title: updates.title,
        description: updates.description,
        content: updates.content,
        file_url: updates.fileUrl,
        file_type: updates.fileType
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data ? mapMaterialFromDB(data) : null;
  } catch (error) {
    console.error('Error updating material:', error);
    return null;
  }
};

// ============================================
// QUIZ OPERATIONS
// ============================================

export const createQuiz = async (quiz: Quiz): Promise<Quiz | null> => {
  try {
    console.log('📝 Creating quiz in Supabase:', quiz.title);
    console.log('🔍 Questions to insert:', quiz.questions.length);
    
    // Insert quiz
    const { data: quizData, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        id: quiz.id,
        class_id: quiz.classId,
        teacher_id: quiz.teacherId,
        title: quiz.title,
        description: quiz.description,
        time_limit: quiz.timeLimit,
        is_active: quiz.isActive,
        created_at: quiz.createdAt
      })
      .select()
      .single();

    if (quizError) {
      console.error('❌ Error inserting quiz:', quizError);
      throw quizError;
    }

    console.log('✅ Quiz inserted successfully:', quizData);

    // Insert questions
    if (quiz.questions.length > 0) {
      console.log('📋 Inserting questions...');
      const questionRecords = quiz.questions.map((q, index) => {
        // For essay questions, store metadata in options JSON
        let optionsData: any;
        if (q.type === 'essay' || (!q.options || q.options.length === 0)) {
          // Essay question - store as special object with metadata
          optionsData = JSON.stringify({
            _isEssay: true,
            _minWords: q.minWords || 100,
            _type: 'essay'
          });
        } else {
          // Multiple choice - store as array
          optionsData = JSON.stringify(q.options || []);
        }
        
        return {
          id: q.id,
          quiz_id: quiz.id,
          question_text: q.questionText,
          options: optionsData,
          correct_answer: q.correctAnswer !== undefined ? q.correctAnswer : 0, // Default 0 for essay
          order_index: index
        };
      });

      console.log('🔍 Question records to insert:', questionRecords);

      const { data: insertedQuestions, error: questionsError } = await supabase
        .from('questions')
        .insert(questionRecords)
        .select();

      if (questionsError) {
        console.error('❌ Error inserting questions:', questionsError);
        throw questionsError;
      }

      console.log('✅ Questions inserted successfully:', insertedQuestions?.length, 'questions');
    } else {
      console.warn('⚠️ No questions to insert');
    }

    return quizData ? mapQuizFromDB(quizData, quiz.questions) : null;
  } catch (error) {
    console.error('❌ Error creating quiz:', error);
    return null;
  }
};

export const getQuizzesByClass = async (classId: string): Promise<Quiz[]> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get quizzes by class');
      return [];
    }

    const { data: quizzes, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('class_id', classId)
      .order('created_at', { ascending: false });

    if (quizError) throw quizError;

    // Get questions for each quiz
    const quizzesWithQuestions = await Promise.all(
      (quizzes || []).map(async (quizData: any) => {
        const { data: questions } = await supabase
          .from('questions')
          .select('*')
          .eq('quiz_id', quizData.id)
          .order('order_index', { ascending: true });

        const mappedQuestions = questions?.map(mapQuestionFromDB) || [];
        return mapQuizFromDB(quizData, mappedQuestions);
      })
    );

    return quizzesWithQuestions;
  } catch (error) {
    console.error('Error getting quizzes by class:', error);
    return [];
  }
};

export const getQuizById = async (id: string): Promise<Quiz | null> => {
  try {
    const { data: quizData, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', id)
      .single();

    if (quizError) throw quizError;

    const { data: questions } = await supabase
      .from('questions')
      .select('*')
      .eq('quiz_id', id)
      .order('order_index', { ascending: true });

    const mappedQuestions = questions?.map(mapQuestionFromDB) || [];
    return quizData ? mapQuizFromDB(quizData, mappedQuestions) : null;
  } catch (error) {
    console.error('Error getting quiz by id:', error);
    return null;
  }
};

/**
 * OPTIMIZED: Batch fetch multiple quizzes by IDs to reduce API calls
 * This replaces individual getQuizById calls in loops
 */
export const getQuizzesByIds = async (ids: string[]): Promise<Quiz[]> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get quizzes by ids');
      return [];
    }

    if (ids.length === 0) return [];

    console.log(`🔄 Batch fetching ${ids.length} quizzes...`);

    const { data: quizzes, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .in('id', ids);

    if (quizError) throw quizError;

    // Get questions for all quizzes in batch
    const { data: allQuestions } = await supabase
      .from('questions')
      .select('*')
      .in('quiz_id', ids)
      .order('quiz_id', { ascending: true })
      .order('order_index', { ascending: true });

    // Group questions by quiz_id
    const questionsByQuiz = new Map<string, any[]>();
    allQuestions?.forEach((question: any) => {
      if (!questionsByQuiz.has(question.quiz_id)) {
        questionsByQuiz.set(question.quiz_id, []);
      }
      questionsByQuiz.get(question.quiz_id)!.push(question);
    });

    // Map quizzes with their questions
    const quizzesWithQuestions = (quizzes || []).map((quizData: any) => {
      const quizQuestions = questionsByQuiz.get(quizData.id) || [];
      const mappedQuestions = quizQuestions.map(mapQuestionFromDB);
      return mapQuizFromDB(quizData, mappedQuestions);
    });

    console.log(`✅ Successfully fetched ${quizzesWithQuestions.length} quizzes`);
    return quizzesWithQuestions;
  } catch (error) {
    console.error('Error batch getting quizzes by ids:', error);
    return [];
  }
};

export const updateQuiz = async (id: string, updates: Partial<Quiz>): Promise<Quiz | null> => {
  try {
    console.log('📝 Updating quiz in Supabase:', id);
    console.log('🔍 Updates:', updates);
    
    // Update quiz basic info
    const { data, error } = await supabase
      .from('quizzes')
      .update({
        title: updates.title,
        description: updates.description,
        time_limit: updates.timeLimit,
        is_active: updates.isActive
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('❌ Error updating quiz:', error);
      throw error;
    }

    console.log('✅ Quiz updated successfully');

    // Update questions if provided
    if (updates.questions && updates.questions.length > 0) {
      console.log('📋 Updating questions...');
      
      // Delete old questions
      const { error: deleteError } = await supabase
        .from('questions')
        .delete()
        .eq('quiz_id', id);

      if (deleteError) {
        console.error('❌ Error deleting old questions:', deleteError);
        throw deleteError;
      }

      console.log('✅ Old questions deleted');

      // Insert new questions
      const questionRecords = updates.questions.map((q, index) => ({
        id: q.id,
        quiz_id: id,
        question_text: q.questionText,
        options: JSON.stringify(q.options),
        correct_answer: q.correctAnswer,
        order_index: index
      }));

      console.log('🔍 Inserting new questions:', questionRecords.length);

      const { data: insertedQuestions, error: insertError } = await supabase
        .from('questions')
        .insert(questionRecords)
        .select();

      if (insertError) {
        console.error('❌ Error inserting new questions:', insertError);
        throw insertError;
      }

      console.log('✅ Questions updated successfully:', insertedQuestions?.length);
    }
    
    // Get questions for the quiz
    const { data: questions } = await supabase
      .from('questions')
      .select('*')
      .eq('quiz_id', id)
      .order('order_index', { ascending: true });

    const mappedQuestions = questions?.map(mapQuestionFromDB) || [];
    console.log('✅ Final quiz with questions:', mappedQuestions.length);
    
    return data ? mapQuizFromDB(data, mappedQuestions) : null;
  } catch (error) {
    console.error('❌ Error updating quiz:', error);
    return null;
  }
};

export const toggleQuizActive = async (id: string): Promise<boolean> => {
  try {
    // Get current quiz status
    const { data: quizData, error: fetchError } = await supabase
      .from('quizzes')
      .select('is_active')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    // Toggle the status
    const { error: updateError } = await supabase
      .from('quizzes')
      .update({ is_active: !quizData.is_active })
      .eq('id', id);

    if (updateError) throw updateError;
    return true;
  } catch (error) {
    console.error('Error toggling quiz active:', error);
    return false;
  }
};

// ============================================
// QUIZ SUBMISSION OPERATIONS
// ============================================

export const createSubmission = async (submission: QuizSubmission): Promise<QuizSubmission | null> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot create submission');
      return null;
    }

    console.log('💾 Creating submission to Supabase:', {
      id: submission.id,
      quizId: submission.quizId,
      studentId: submission.studentId,
      score: submission.score
    });

    const { data, error } = await supabase
      .from('quiz_submissions')
      .insert({
        id: submission.id,
        quiz_id: submission.quizId,
        student_id: submission.studentId,
        class_id: submission.classId,
        answers: JSON.stringify(submission.answers),
        score: submission.score,
        time_taken: submission.timeTaken,
        submitted_at: submission.submittedAt
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Supabase error creating submission:', error);
      throw error;
    }
    
    console.log('✅ Submission created successfully in Supabase:', data);
    return data ? mapSubmissionFromDB(data) : null;
  } catch (error) {
    console.error('Error creating submission:', error);
    return null;
  }
};

export const getSubmissionsByQuiz = async (quizId: string): Promise<QuizSubmission[]> => {
  try {
    if (!supabase) {
      console.warn('⚠️ Supabase not configured, cannot get submissions by quiz');
      return [];
    }

    console.log('📊 Getting submissions for quiz:', quizId);
    const { data, error } = await supabase
      .from('quiz_submissions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('score', { ascending: false });

    if (error) throw error;
    
    console.log(`✅ Found ${data?.length || 0} submissions for quiz ${quizId}`);
    return data ? data.map((submission: any) => mapSubmissionFromDB(submission)) : [];
  } catch (error) {
    console.error('Error getting submissions by quiz:', error);
    return [];
  }
};

export const getSubmissionByQuizAndStudent = async (quizId: string, studentId: string): Promise<QuizSubmission | null> => {
  try {
    const { data, error } = await supabase
      .from('quiz_submissions')
      .select('*')
      .eq('quiz_id', quizId)
      .eq('student_id', studentId)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;
    return data ? mapSubmissionFromDB(data) : null;
  } catch (error) {
    console.error('Error getting submission:', error);
    return null;
  }
};

export const getSubmissionsByStudent = async (studentId: string): Promise<QuizSubmission[]> => {
  try {
    const { data, error } = await supabase
      .from('quiz_submissions')
      .select('*')
      .eq('student_id', studentId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return data ? data.map((submission: any) => mapSubmissionFromDB(submission)) : [];
  } catch (error) {
    console.error('Error getting submissions by student:', error);
    return [];
  }
};

// ============================================
// NOTE OPERATIONS
// ============================================

export const createNote = async (note: Note): Promise<Note | null> => {
  try {
    const { data, error} = await supabase
      .from('notes')
      .insert({
        id: note.id,
        user_id: note.userId,
        title: note.title,
        content: note.content,
        created_at: note.createdAt,
        updated_at: note.updatedAt
      })
      .select()
      .single();

    if (error) throw error;
    return data ? mapNoteFromDB(data) : null;
  } catch (error) {
    console.error('Error creating note:', error);
    return null;
  }
};

export const getNotesByUser = async (userId: string): Promise<Note[]> => {
  try {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data ? data.map(mapNoteFromDB) : [];
  } catch (error) {
    console.error('Error getting notes by user:', error);
    return [];
  }
};

export const updateNote = async (id: string, updates: Partial<Note>): Promise<Note | null> => {
  try {
    const { data, error } = await supabase
      .from('notes')
      .update({
        title: updates.title,
        content: updates.content,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data ? mapNoteFromDB(data) : null;
  } catch (error) {
    console.error('Error updating note:', error);
    return null;
  }
};

export const deleteNote = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting note:', error);
    return false;
  }
};

// ============================================
// TODO OPERATIONS
// ============================================

export const createTodo = async (todo: Todo): Promise<Todo | null> => {
  try {
    const { data, error } = await supabase
      .from('todos')
      .insert({
        id: todo.id,
        user_id: todo.userId,
        task: todo.task,
        completed: todo.completed,
        created_at: todo.createdAt
      })
      .select()
      .single();

    if (error) throw error;
    return data ? mapTodoFromDB(data) : null;
  } catch (error) {
    console.error('Error creating todo:', error);
    return null;
  }
};

export const getTodosByUser = async (userId: string): Promise<Todo[]> => {
  try {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ? data.map((todo: any) => mapTodoFromDB(todo)) : [];
  } catch (error) {
    console.error('Error getting todos by user:', error);
    return [];
  }
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<Todo | null> => {
  try {
    const { data, error } = await supabase
      .from('todos')
      .update({
        task: updates.task,
        completed: updates.completed
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data ? mapTodoFromDB(data) : null;
  } catch (error) {
    console.error('Error updating todo:', error);
    return null;
  }
};

export const deleteTodo = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting todo:', error);
    return false;
  }
};

// ============================================
// NOTIFICATION OPERATIONS
// ============================================

export const createNotification = async (notification: Notification): Promise<Notification | null> => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        id: notification.id,
        user_id: notification.userId,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        is_read: notification.isRead,
        created_at: notification.createdAt
      })
      .select()
      .single();

    if (error) throw error;
    return data ? mapNotificationFromDB(data) : null;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

export const getNotificationsByUser = async (userId: string): Promise<Notification[]> => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ? data.map((notification: any) => mapNotificationFromDB(notification)) : [];
  } catch (error) {
    console.error('Error getting notifications by user:', error);
    return [];
  }
};

export const markNotificationAsRead = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
};

// ============================================
// MAPPER FUNCTIONS (DB to App Format)
// ============================================

const mapUserFromDB = (data: any): User => {
  return {
    id: data.id,
    email: data.email,
    password: data.password,
    name: data.name,
    role: data.role,
    avatar: data.avatar,
    phone: data.phone,
    address: data.address,
    createdAt: data.created_at
  };
};

const mapClassFromDB = (data: any, studentIds: string[]): Class => ({
  id: data.id,
  name: data.name,
  description: data.description,
  code: data.code,
  teacherId: data.teacher_id,
  studentIds: studentIds,
  createdAt: data.created_at
});

const mapMaterialFromDB = (data: any): Material => {
  return {
    id: data.id,
    classId: data.class_id,
    teacherId: data.teacher_id,
    title: data.title,
    description: data.description,
    content: data.content,
    fileUrl: data.file_url,
    fileType: data.file_type,
    createdAt: data.created_at
  };
};

const mapQuizFromDB = (data: any, questions: Question[]): Quiz => ({
  id: data.id,
  classId: data.class_id,
  teacherId: data.teacher_id,
  title: data.title,
  description: data.description,
  timeLimit: data.time_limit,
  isActive: data.is_active,
  questions: questions,
  createdAt: data.created_at
});

const mapQuestionFromDB = (data: any): Question => {
  const optionsRaw = typeof data.options === 'string' ? JSON.parse(data.options) : data.options;

  // Check if this is an essay question (stored as special object)
  let type: 'multiple_choice' | 'essay' = 'multiple_choice';
  let options: string[] = [];
  let minWords = 100;

  if (optionsRaw && typeof optionsRaw === 'object') {
    if (optionsRaw._isEssay) {
      // Essay question metadata
      type = 'essay';
      minWords = optionsRaw._minWords || 100;
      options = [];
    } else if (Array.isArray(optionsRaw)) {
      // Multiple choice options array
      type = optionsRaw.length > 0 ? 'multiple_choice' : 'essay';
      options = optionsRaw;
      minWords = 100;
    } else {
      // Fallback - treat as essay if not array
      type = 'essay';
      options = [];
      minWords = 100;
    }
  }

  return {
    id: data.id,
    questionText: data.question_text,
    options: options,
    correctAnswer: data.correct_answer,
    type: type,
    minWords: minWords
  };
};

const mapSubmissionFromDB = (data: any): QuizSubmission => ({
  id: data.id,
  quizId: data.quiz_id,
  studentId: data.student_id,
  classId: data.class_id,
  answers: typeof data.answers === 'string' ? JSON.parse(data.answers) : data.answers,
  score: data.score,
  timeTaken: data.time_taken,
  submittedAt: data.submitted_at
});

const mapNoteFromDB = (data: any): Note => ({
  id: data.id,
  userId: data.user_id,
  title: data.title,
  content: data.content,
  createdAt: data.created_at,
  updatedAt: data.updated_at
});

const mapTodoFromDB = (data: any): Todo => ({
  id: data.id,
  userId: data.user_id,
  task: data.task,
  completed: data.completed,
  createdAt: data.created_at
});

const mapNotificationFromDB = (data: any): Notification => ({
  id: data.id,
  userId: data.user_id,
  title: data.title,
  message: data.message,
  type: data.type,
  isRead: data.is_read,
  createdAt: data.created_at
});