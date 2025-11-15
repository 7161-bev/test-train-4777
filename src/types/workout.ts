export type Difficulty = 'не выполнил' | 'сложно' | 'нормально' | 'легко' | '';

export interface AudioMeta {
  mime: string;
  size: number;
  recordedAt: string;
  base64?: string;
  blobUrl?: string;
}

export interface ExerciseMeta {
  done: boolean;
  difficulty: Difficulty;
  note: string;
  audio?: AudioMeta;
}

export interface Exercise {
  id: string;
  name: string;
  reps_or_time: string;
  meta: ExerciseMeta;
}

export interface Block {
  block_name: string;
  exercises: Exercise[];
}

export interface WorkoutRecommendations {
  between_exercises?: string;
  between_blocks?: string;
  [key: string]: string | undefined;
}

export interface WorkoutData {
  format: string;
  blocks: Block[];
  recommendations: WorkoutRecommendations;
  exportedAt?: string;
}

export interface WorkoutHistory {
  id: string;
  timestamp: string;
  data: WorkoutData;
}

export interface WorkoutState {
  currentWorkout: WorkoutData | null;
  history: WorkoutHistory[];
  lastSaved: string | null;
}

export interface InputWorkoutData {
  format: string;
  blocks: {
    block_name: string;
    exercises: {
      name: string;
      reps_or_time: string;
    }[];
  }[];
  recommendations?: WorkoutRecommendations;
}
