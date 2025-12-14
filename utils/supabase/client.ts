// Singleton Supabase Client
// This ensures only one instance is created across the entire app
import { createClient } from '@supabase/supabase-js';

// Safely get environment variables
const getEnvVar = (key: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || '';
    }
    return '';
  } catch (error) {
    console.warn('Environment variables not available:', error);
    return '';
  }
};

// Supabase configuration using Vite environment variables
const SUPABASE_URL = getEnvVar('VITE_SUPABASE_URL');
const SUPABASE_ANON_KEY = getEnvVar('VITE_SUPABASE_ANON_KEY');

// Debug: Log environment variables (remove in production)
console.log('🔍 Debug Environment Variables:');
console.log('VITE_SUPABASE_URL:', SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY ? `${SUPABASE_ANON_KEY.substring(0, 20)}...` : '❌ NOT FOUND');

// Check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return SUPABASE_URL !== '' && SUPABASE_ANON_KEY !== '' &&
         SUPABASE_URL.includes('supabase') && SUPABASE_ANON_KEY.length > 20;
};

// Create Supabase client
let supabaseClient: any = null;

if (isSupabaseConfigured()) {
  try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: localStorage,
        storageKey: 'queez-auth-token',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
    console.log('✅ Supabase client initialized successfully');

    // Test connection by trying to get user session
    supabaseClient.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('❌ Supabase connection test failed:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
      } else {
        console.log('✅ Supabase connection test successful');
        console.log('Session status:', data.session ? 'Active session found' : 'No active session');
      }
    }).catch((err) => {
      console.error('❌ Supabase connection test error:', err);
    });

  } catch (error) {
    console.error('❌ Failed to initialize Supabase client:', error);
  }
} else {
  console.warn('⚠️ Supabase credentials not configured. Please check your .env file.');
}

// Export the singleton instance
export { supabaseClient };

// Export API base URL
export const API_BASE_URL = `${SUPABASE_URL}/functions/v1/make-server-4f5152ab`;
