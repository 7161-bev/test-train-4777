import type { InputWorkoutData, WorkoutData } from '@/types/workout';

interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: WorkoutData;
}

class ValidatorsService {
  validateInput(input: unknown): ValidationResult {
    try {
      if (!input || typeof input !== 'object') {
        return { valid: false, error: 'Неверный формат JSON' };
      }

      const data = input as any;

      if (typeof data.format !== 'string' || !data.format.trim()) {
        return { valid: false, error: 'Поле "format" обязательно и должно быть строкой' };
      }

      if (!Array.isArray(data.blocks)) {
        return { valid: false, error: 'Поле "blocks" должно быть массивом' };
      }

      if (data.blocks.length === 0) {
        return { valid: false, error: 'Необходимо хотя бы один блок упражнений' };
      }

      for (let i = 0; i < data.blocks.length; i++) {
        const block = data.blocks[i];
        
        if (typeof block.block_name !== 'string' || !block.block_name.trim()) {
          return { valid: false, error: `Блок ${i + 1}: отсутствует название блока` };
        }

        if (!Array.isArray(block.exercises)) {
          return { valid: false, error: `Блок "${block.block_name}": exercises должен быть массивом` };
        }

        if (block.exercises.length === 0) {
          return { valid: false, error: `Блок "${block.block_name}": необходимо хотя бы одно упражнение` };
        }

        for (let j = 0; j < block.exercises.length; j++) {
          const exercise = block.exercises[j];
          
          if (typeof exercise.name !== 'string' || !exercise.name.trim()) {
            return { valid: false, error: `Блок "${block.block_name}", упражнение ${j + 1}: отсутствует название` };
          }

          if (typeof exercise.reps_or_time !== 'string' || !exercise.reps_or_time.trim()) {
            return { valid: false, error: `Блок "${block.block_name}", упражнение "${exercise.name}": отсутствует количество повторений/время` };
          }
        }
      }

      const normalized = this.normalizeInput(data as InputWorkoutData);
      return { valid: true, data: normalized };
    } catch (error) {
      return { valid: false, error: 'Ошибка валидации JSON' };
    }
  }

  normalizeInput(input: InputWorkoutData): WorkoutData {
    let exerciseCounter = 0;

    const normalized: WorkoutData = {
      format: input.format,
      recommendations: input.recommendations || {},
      blocks: input.blocks.map((block) => ({
        block_name: block.block_name,
        exercises: block.exercises.map((exercise) => ({
          id: `ex-${++exerciseCounter}`,
          name: exercise.name,
          reps_or_time: exercise.reps_or_time,
          meta: {
            done: false,
            difficulty: '',
            note: '',
          },
        })),
      })),
    };

    return normalized;
  }

  validateFileSize(file: File): ValidationResult {
    const MAX_SIZE = 5 * 1024 * 1024;
    
    if (file.size > MAX_SIZE) {
      return { valid: false, error: 'Файл слишком большой (макс. 5MB)' };
    }
    
    return { valid: true };
  }

  validateFileType(file: File): ValidationResult {
    if (!file.type.includes('json') && !file.name.endsWith('.json')) {
      return { valid: false, error: 'Неверный тип файла. Ожидается JSON' };
    }
    
    return { valid: true };
  }
}

export const validatorsService = new ValidatorsService();
