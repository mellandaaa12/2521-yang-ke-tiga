// Utility to seed demo accounts for table-based authentication
// Run this in browser console or call from a component

import { supabaseClient } from './supabase/client';

const supabase = supabaseClient;

export const seedDemoAccounts = async () => {
  console.log('🌱 Seeding demo accounts...');

  const demoAccounts = [
    {
      id: 'teacher_001',
      email: 'guru@queez.com',
      password: 'password123',
      name: 'Budi Santoso',
      role: 'teacher',
      phone: '081234567890',
      address: 'Jakarta, Indonesia'
    },
    {
      id: 'student_001',
      email: 'murid@queez.com',
      password: 'password123',
      name: 'Siti Rahayu',
      role: 'student',
      phone: '081234567891',
      address: 'Bandung, Indonesia'
    }
  ];

  for (const account of demoAccounts) {
    try {
      console.log(`📝 Seeding account: ${account.email}`);

      const { data, error } = await supabase
        .from('users')
        .upsert([account], { onConflict: 'id' })
        .select();

      if (error) {
        console.error(`❌ Error seeding ${account.email}:`, error);
      } else {
        console.log(`✅ Successfully seeded ${account.email}`);
      }
    } catch (err) {
      console.error(`❌ Exception seeding ${account.email}:`, err);
    }
  }

  console.log('✅ Demo account seeding completed!');
  console.log('🔑 You can now login with:');
  console.log('   Teacher: guru@queez.com / password123');
  console.log('   Student: murid@queez.com / password123');
};

// For browser console usage
if (typeof window !== 'undefined') {
  (window as any).seedDemoAccounts = seedDemoAccounts;
}
