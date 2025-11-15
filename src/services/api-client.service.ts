import type { WorkoutData } from '@/types/workout';

interface ApiOptions {
  url: string;
  timeout?: number;
  maxRetries?: number;
}

class ApiClientService {
  private defaultTimeout = 10000;
  private defaultMaxRetries = 3;

  async sendResults(data: WorkoutData, options: ApiOptions): Promise<void> {
    const timeout = options.timeout || this.defaultTimeout;
    const maxRetries = options.maxRetries || this.defaultMaxRetries;

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(options.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (attempt < maxRetries - 1) {
          const backoffDelay = Math.min(1000 * Math.pow(2, attempt), 10000);
          await new Promise(resolve => setTimeout(resolve, backoffDelay));
        }
      }
    }

    throw new Error(`Не удалось отправить данные после ${maxRetries} попыток: ${lastError?.message}`);
  }
}

export const apiClientService = new ApiClientService();
