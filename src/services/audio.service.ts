import type { AudioMeta } from '@/types/workout';

class AudioService {
  private mediaRecorders: Map<string, MediaRecorder> = new Map();
  private audioChunks: Map<string, Blob[]> = new Map();
  private activeStreams: Map<string, MediaStream> = new Map();

  async startRecording(key: string): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.activeStreams.set(key, stream);

      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      
      this.audioChunks.set(key, chunks);
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.start();
      this.mediaRecorders.set(key, mediaRecorder);
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error('Не удалось начать запись. Проверьте разрешения микрофона.');
    }
  }

  async stopRecording(key: string): Promise<Omit<AudioMeta, 'base64'> & { blobUrl: string }> {
    return new Promise((resolve, reject) => {
      const recorder = this.mediaRecorders.get(key);
      const chunks = this.audioChunks.get(key);
      
      if (!recorder || !chunks) {
        reject(new Error('Запись не найдена'));
        return;
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType });
        const blobUrl = URL.createObjectURL(blob);
        
        const stream = this.activeStreams.get(key);
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
          this.activeStreams.delete(key);
        }
        
        this.mediaRecorders.delete(key);
        this.audioChunks.delete(key);

        resolve({
          blobUrl,
          mime: recorder.mimeType,
          size: blob.size,
          recordedAt: new Date().toISOString(),
        });
      };

      recorder.onerror = () => {
        reject(new Error('Ошибка при остановке записи'));
      };

      recorder.stop();
    });
  }

  isRecording(key: string): boolean {
    const recorder = this.mediaRecorders.get(key);
    return recorder?.state === 'recording';
  }

  cancelRecording(key: string): void {
    const recorder = this.mediaRecorders.get(key);
    const stream = this.activeStreams.get(key);
    
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      this.activeStreams.delete(key);
    }
    
    this.mediaRecorders.delete(key);
    this.audioChunks.delete(key);
  }

  async blobToBase64(blobUrl: string): Promise<string> {
    try {
      const response = await fetch(blobUrl);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          const base64Data = base64.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Failed to convert blob to base64:', error);
      throw new Error('Не удалось конвертировать аудио');
    }
  }

  revokeObjectURL(url: string): void {
    URL.revokeObjectURL(url);
  }

  cleanup(): void {
    this.mediaRecorders.forEach((_recorder, key) => {
      this.cancelRecording(key);
    });
    this.mediaRecorders.clear();
    this.audioChunks.clear();
    this.activeStreams.clear();
  }
}

export const audioService = new AudioService();
