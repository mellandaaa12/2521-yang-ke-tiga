// Import supabase client for auth operations
import { supabaseClient } from '../utils/supabase/client';
import { initializeData } from './localStorage';
import { register, logout, saveSession, getSession, clearSession, RegisterData } from './authService';

const supabase = supabaseClient;

// ============================================
// AUTH API OBJECT
// ============================================

export const authAPI = {
  login: async (email: string, password: string) => {
    console.log('🔐 Starting table-based login for email:', email);

    // Step 1: Query user by email first (without password for security)
    console.log('📋 Querying user from public.users table by email...');
    const { data: userData, error: queryError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single();

    console.log('📊 Query result:', {
      data: userData,
      error: queryError,
      hasData: !!userData,
      errorMessage: queryError?.message
    });

    if (queryError) {
      console.error('❌ Database query error:', queryError);
      if (queryError.code === 'PGRST116') {
        throw new Error('Email tidak terdaftar');
      }
      throw new Error('Login failed: ' + queryError.message);
    }

    if (!userData) {
      console.error('❌ No user data found');
      throw new Error('Email tidak terdaftar');
    }

    // Step 2: Check password client-side
    console.log('🔍 Checking password...');
    if (userData.password !== password) {
      console.error('❌ Password mismatch');
      throw new Error('Password salah');
    }

    console.log('✅ User authenticated:', {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role
    });

    // Step 3: Create session object (table-based)
    const session = {
      access_token: `table_auth_${userData.id}_${Date.now()}`, // Generate simple token for table-based auth
      refresh_token: `refresh_${userData.id}_${Date.now()}`,
      user: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        institution: userData.address, // Map address to institution if needed
        phone: userData.phone,
        avatar: userData.avatar,
      }
    };

    // Save session
    saveSession(session);

    console.log('✅ Table-based login successful, session saved');
    return { success: true, data: session };
  },
  register: async (data: RegisterData) => {
    try {
      const session = await register(data);
      return { success: true, data: session };
    } catch (error) {
      return { success: false, message: (error as Error).message };
    }
  },
  logout
};

// ============================================
// SESSION MANAGEMENT
// ============================================

export { saveSession, getSession, clearSession };

// ============================================
// API BASE URL HELPER (untuk future local APIs)
// ============================================

/**
 * Helper untuk mendapatkan base URL API
 * Mudah diganti antara localhost dan ngrok
 */
export const getApiBaseUrl = (): string => {
  // Untuk development lokal (ganti ke ngrok URL saat testing)
  // return 'http://localhost:3000'; // Jika ada backend lokal

  // Saat ini hanya menggunakan Supabase (cloud)
  return '';
};

// Initialize data on first load
initializeData();
