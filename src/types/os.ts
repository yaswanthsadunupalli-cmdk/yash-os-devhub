export type AppId = 'arena' | 'schedule' | 'courses' | 'radar' | 'notes';

export type WallpaperId = 'sequoia' | 'aurora' | 'obsidian';

export interface WindowGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowState {
  id: AppId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  geometry: WindowGeometry;
}

export type DsaPlatform =
  | 'LeetCode'
  | 'Striver A2Z'
  | 'CodeChef'
  | 'Apna College';

export type DsaTopic =
  | 'Arrays'
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Strings'
  | 'Recursion'
  | 'Linked List'
  | 'Trees'
  | 'Graphs'
  | 'DP';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ProblemStatus = 'Todo' | 'Solved' | 'Revise';

export interface DsaProblem {
  id: string;
  title: string;
  platform: DsaPlatform;
  topic: DsaTopic;
  pattern: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  url: string;
  timeComplexity: string;
  spaceComplexity: string;
  notes: string;
  javaCode: string;
}

export type RoutineCategory = 'DSA' | 'CSE' | 'Health' | 'Build';

export interface RoutineBlock {
  id: string;
  time: string;
  endTime: string;
  title: string;
  category: RoutineCategory;
  completed: boolean;
  notes: string;
}

export interface CourseModule {
  id: string;
  title: string;
  done: boolean;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  attendance: number;
  nextDeadline: string;
  accent: string;
  modules: CourseModule[];
  examNotes: string;
}

export interface RadarItem {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  summary: string;
  kind: 'news' | 'paper';
  tag: string;
  authors?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  updatedAt: string;
}

export interface StreakData {
  count: number;
  lastActiveDate: string; // YYYY-MM-DD in IST
  todayCompleted: boolean;
}
