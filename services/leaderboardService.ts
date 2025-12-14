// Leaderboard Service - Queez Learning Platform
// Handles leaderboard and gamification

import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-4f5152ab`;

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : `Bearer ${publicAnonKey}`
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  
  if (!data.success) {
    throw new Error(data.message || 'Operation failed');
  }
  
  return data;
}

// =============================================
// TYPES
// =============================================

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  name: string;
  email: string;
  total_points: number;
  level: number;
  position: number;
}

export interface StudentStats {
  total_points: number;
  level: number;
  rank: number;
  courses_count: number;
  quizzes_completed: number;
  achievements_count: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points_required: number;
  created_at: string;
}

export interface StudentAchievement {
  id: string;
  student_id: string;
  achievement_id: string;
  earned_at: string;
  achievement: Achievement;
}

// =============================================
// LEADERBOARD FUNCTIONS
// =============================================

export async function getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
  const response = await fetch(`${API_BASE_URL}/gamification/leaderboard?limit=${limit}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });

  const result = await handleResponse<{ data: LeaderboardEntry[] }>(response);
  return result.data;
}

export async function getTopPlayers(): Promise<LeaderboardEntry[]> {
  return getLeaderboard(10);
}

export async function getMyRank(): Promise<LeaderboardEntry | null> {
  const leaderboard = await getLeaderboard(100); // Get top 100
  const userStr = localStorage.getItem('user');
  
  if (!userStr) return null;
  
  try {
    const user = JSON.parse(userStr);
    return leaderboard.find(entry => entry.user_id === user.id) || null;
  } catch (error) {
    console.error('Error finding user rank:', error);
    return null;
  }
}
