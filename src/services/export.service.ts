import type { WorkoutData } from '@/types/workout';
import { audioService } from './audio.service';

interface ExportOptions {
  embedAudioAsBase64?: boolean;
}

class ExportService {
  async exportResults(data: WorkoutData, options: ExportOptions = {}): Promise<void> {
    try {
      const exportData = JSON.parse(JSON.stringify(data));
      exportData.exportedAt = new Date().toISOString();

      if (options.embedAudioAsBase64) {
        await this.embedAudioData(exportData);
      } else {
        this.removeAudioUrls(exportData);
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      });

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      anchor.href = url;
      anchor.download = `workout-${timestamp}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export results:', error);
      throw new Error('Не удалось экспортировать результаты');
    }
  }

  private async embedAudioData(data: WorkoutData): Promise<void> {
    const promises: Promise<void>[] = [];

    data.blocks.forEach((block) => {
      block.exercises.forEach((exercise) => {
        if (exercise.meta.audio?.blobUrl) {
          promises.push(
            (async () => {
              try {
                const base64 = await audioService.blobToBase64(exercise.meta.audio!.blobUrl!);
                exercise.meta.audio!.base64 = base64;
                delete exercise.meta.audio!.blobUrl;
              } catch (error) {
                console.error(`Failed to encode audio for exercise ${exercise.id}:`, error);
              }
            })()
          );
        }
      });
    });

    await Promise.all(promises);
  }

  private removeAudioUrls(data: WorkoutData): void {
    data.blocks.forEach((block) => {
      block.exercises.forEach((exercise) => {
        if (exercise.meta.audio?.blobUrl) {
          delete exercise.meta.audio.blobUrl;
        }
        if (exercise.meta.audio && !exercise.meta.audio.base64) {
          delete exercise.meta.audio;
        }
      });
    });
  }
}

export const exportService = new ExportService();
