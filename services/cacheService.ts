// Cache Service - In-memory caching untuk faster loading
// Priority 3: Performance optimization

import { Class, Material, Quiz, QuizSubmission } from './localStorage';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class CacheService {
  private cache: Map<string, CacheEntry<any>>;
  private defaultTTL: number; // Time to live dalam ms

  constructor(defaultTTL: number = 5 * 60 * 1000) { // Default 5 menit
    this.cache = new Map();
    this.defaultTTL = defaultTTL;
    
    // Clean up expired entries setiap 1 menit
    setInterval(() => this.cleanExpired(), 60 * 1000);
  }

  /**
   * Set cache dengan key dan value
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const expiresAt = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt
    });
  }

  /**
   * Get cache by key
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  /**
   * Check if key exists and not expired
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return false;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete cache by key
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clear cache by prefix
   */
  clearByPrefix(prefix: string): void {
    const keys = Array.from(this.cache.keys());
    keys.forEach(key => {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    });
  }

  /**
   * Clean up expired entries
   */
  private cleanExpired(): void {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    entries.forEach(([key, entry]) => {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    });
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Get all keys
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }
}

// Create singleton instance
const cacheService = new CacheService();

export default cacheService;

// ============================================
// CACHED DATA OPERATIONS
// ============================================

/**
 * Get classes by teacher with caching
 */
export async function getCachedClassesByTeacher<T>(
  teacherId: string,
  fetchFunction: (teacherId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `classes_teacher_${teacherId}`;
  
  // Try to get from cache
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  // Fetch from source
  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(teacherId);
  
  // Save to cache (5 minutes TTL)
  cacheService.set(cacheKey, data, 5 * 60 * 1000);
  
  return data;
}

/**
 * Get classes by student with caching
 */
export async function getCachedClassesByStudent<T>(
  studentId: string,
  fetchFunction: (studentId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `classes_student_${studentId}`;
  
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(studentId);
  cacheService.set(cacheKey, data, 5 * 60 * 1000);
  
  return data;
}

/**
 * Get class by ID with caching
 */
export async function getCachedClassById<T>(
  classId: string,
  fetchFunction: (classId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `class_${classId}`;
  
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(classId);
  cacheService.set(cacheKey, data, 5 * 60 * 1000);
  
  return data;
}

/**
 * Get materials by class with caching
 */
export async function getCachedMaterialsByClass<T>(
  classId: string,
  fetchFunction: (classId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `materials_class_${classId}`;
  
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(classId);
  cacheService.set(cacheKey, data, 3 * 60 * 1000); // 3 minutes TTL
  
  return data;
}

/**
 * Get quizzes by class with caching
 */
export async function getCachedQuizzesByClass<T>(
  classId: string,
  fetchFunction: (classId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `quizzes_class_${classId}`;
  
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(classId);
  cacheService.set(cacheKey, data, 3 * 60 * 1000); // 3 minutes TTL
  
  return data;
}

/**
 * Get submissions by quiz with caching
 */
export async function getCachedSubmissionsByQuiz<T>(
  quizId: string,
  fetchFunction: (quizId: string) => Promise<T>
): Promise<T> {
  const cacheKey = `submissions_quiz_${quizId}`;
  
  const cached = cacheService.get<T>(cacheKey);
  if (cached) {
    console.log('✅ Cache hit:', cacheKey);
    return cached;
  }

  console.log('⚠️ Cache miss:', cacheKey);
  const data = await fetchFunction(quizId);
  cacheService.set(cacheKey, data, 2 * 60 * 1000); // 2 minutes TTL
  
  return data;
}

/**
 * Invalidate cache for specific class
 */
export function invalidateClassCache(classId: string): void {
  cacheService.delete(`class_${classId}`);
  cacheService.clearByPrefix(`materials_class_${classId}`);
  cacheService.clearByPrefix(`quizzes_class_${classId}`);
  console.log('🗑️ Invalidated cache for class:', classId);
}

/**
 * Invalidate cache for specific quiz
 */
export function invalidateQuizCache(quizId: string): void {
  cacheService.delete(`quiz_${quizId}`);
  cacheService.clearByPrefix(`submissions_quiz_${quizId}`);
  console.log('🗑️ Invalidated cache for quiz:', quizId);
}

/**
 * Invalidate cache for teacher
 */
export function invalidateTeacherCache(teacherId: string): void {
  cacheService.delete(`classes_teacher_${teacherId}`);
  console.log('🗑️ Invalidated cache for teacher:', teacherId);
}

/**
 * Invalidate cache for student
 */
export function invalidateStudentCache(studentId: string): void {
  cacheService.delete(`classes_student_${studentId}`);
  cacheService.clearByPrefix(`submissions_student_${studentId}`);
  console.log('🗑️ Invalidated cache for student:', studentId);
}

/**
 * Prefetch data for faster navigation
 */
export async function prefetchClassData(classId: string): Promise<void> {
  try {
    console.log('🚀 Prefetching data for class:', classId);
    
    // Import functions
    const { syncGetClassById, syncGetMaterialsByClass, syncGetQuizzesByClass } = await import('./dataSync');
    
    // Prefetch in parallel
    await Promise.all([
      getCachedClassById(classId, syncGetClassById),
      getCachedMaterialsByClass(classId, syncGetMaterialsByClass),
      getCachedQuizzesByClass(classId, syncGetQuizzesByClass)
    ]);
    
    console.log('✅ Prefetch complete for class:', classId);
  } catch (error) {
    console.error('❌ Prefetch error:', error);
  }
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
  return {
    size: cacheService.size(),
    keys: cacheService.keys()
  };
}
