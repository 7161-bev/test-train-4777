import type { WorkoutState } from '@/types/workout';

const STORAGE_KEY = 'workout-trainer-state';
const MAX_SIZE_WARNING = 5 * 1024 * 1024;

class StorageService {
  save(state: WorkoutState): void {
    try {
      const cleanState = this.cleanState(state);
      const serialized = JSON.stringify(cleanState);
      
      if (serialized.length > MAX_SIZE_WARNING) {
        console.warn('State size exceeds 5MB. Consider cleaning up old history.');
      }
      
      localStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(`${STORAGE_KEY}-timestamp`, new Date().toISOString());
    } catch (error) {
      console.error('Failed to save state:', error);
      throw new Error('Не удалось сохранить состояние');
    }
  }

  load(): WorkoutState | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return null;
      
      return JSON.parse(stored) as WorkoutState;
    } catch (error) {
      console.error('Failed to load state:', error);
      return null;
    }
  }

  getLastSaveTimestamp(): string | null {
    return localStorage.getItem(`${STORAGE_KEY}-timestamp`);
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(`${STORAGE_KEY}-timestamp`);
  }

  private cleanState(state: WorkoutState): WorkoutState {
    const cleaned = JSON.parse(JSON.stringify(state));
    
    if (cleaned.currentWorkout?.blocks) {
      cleaned.currentWorkout.blocks.forEach((block: any) => {
        block.exercises.forEach((exercise: any) => {
          if (exercise.meta?.audio?.blobUrl) {
            delete exercise.meta.audio.blobUrl;
          }
        });
      });
    }
    
    cleaned.history?.forEach((workout: any) => {
      workout.data.blocks?.forEach((block: any) => {
        block.exercises.forEach((exercise: any) => {
          if (exercise.meta?.audio?.blobUrl) {
            delete exercise.meta.audio.blobUrl;
          }
        });
      });
    });
    
    if (cleaned.history && cleaned.history.length > 20) {
      cleaned.history = cleaned.history.slice(-20);
    }
    
    return cleaned;
  }
}

export const storageService = new StorageService();
