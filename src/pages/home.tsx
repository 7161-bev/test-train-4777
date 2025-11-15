import { useState, useEffect, useCallback } from 'react';
import type { WorkoutData, WorkoutState, WorkoutHistory, Exercise } from '@/types/workout';
import { storageService } from '@/services/storage.service';
import { exportService } from '@/services/export.service';
import { apiClientService } from '@/services/api-client.service';
import { audioService } from '@/services/audio.service';
import { LoaderPanel } from '@/components/workout/loader-panel';
import { BlocksList } from '@/components/workout/blocks-list';
import { WorkoutHistory as WorkoutHistoryComponent } from '@/components/workout/workout-history';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Download, Send, Loader2, Clock } from 'lucide-react';

export default function Home() {
  const [state, setState] = useState<WorkoutState>({
    currentWorkout: null,
    history: [],
    lastSaved: null,
  });
  const [apiUrl, setApiUrl] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiSuccess, setApiSuccess] = useState(false);

  useEffect(() => {
    const loaded = storageService.load();
    if (loaded) {
      setState(loaded);
    }

    return () => {
      audioService.cleanup();
    };
  }, []);

  useEffect(() => {
    if (state.currentWorkout) {
      storageService.save(state);
      const timestamp = storageService.getLastSaveTimestamp();
      setState(prev => ({ ...prev, lastSaved: timestamp }));
    }
  }, [state.currentWorkout]);

  const handleLoadWorkout = useCallback((data: WorkoutData) => {
    setState(prev => ({
      ...prev,
      currentWorkout: data,
    }));
  }, []);

  const handleUpdateExercise = useCallback((id: string, updates: Partial<Exercise['meta']>) => {
    setState(prev => {
      if (!prev.currentWorkout) return prev;

      const newWorkout = { ...prev.currentWorkout };
      newWorkout.blocks = newWorkout.blocks.map(block => ({
        ...block,
        exercises: block.exercises.map(exercise =>
          exercise.id === id
            ? { ...exercise, meta: { ...exercise.meta, ...updates } }
            : exercise
        ),
      }));

      return { ...prev, currentWorkout: newWorkout };
    });
  }, []);

  const handleExport = useCallback(async (embedAudio: boolean) => {
    if (!state.currentWorkout) return;

    setIsExporting(true);
    try {
      await exportService.exportResults(state.currentWorkout, {
        embedAudioAsBase64: embedAudio,
      });
    } catch (error) {
      console.error('Export failed:', error);
      alert(error instanceof Error ? error.message : 'Ошибка экспорта');
    } finally {
      setIsExporting(false);
    }
  }, [state.currentWorkout]);

  const handleSendToApi = useCallback(async () => {
    if (!state.currentWorkout || !apiUrl.trim()) return;

    setIsSending(true);
    setApiError(null);
    setApiSuccess(false);

    try {
      await apiClientService.sendResults(state.currentWorkout, { url: apiUrl });
      setApiSuccess(true);
      setTimeout(() => setApiSuccess(false), 3000);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Ошибка отправки');
    } finally {
      setIsSending(false);
    }
  }, [state.currentWorkout, apiUrl]);

  const handleSaveToHistory = useCallback(() => {
    if (!state.currentWorkout) return;

    const historyItem: WorkoutHistory = {
      id: `workout-${Date.now()}`,
      timestamp: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(state.currentWorkout)),
    };

    setState(prev => ({
      ...prev,
      history: [...prev.history, historyItem].slice(-20),
    }));
  }, [state.currentWorkout]);

  const handleLoadHistoryItem = useCallback((item: WorkoutHistory) => {
    setState(prev => ({
      ...prev,
      currentWorkout: JSON.parse(JSON.stringify(item.data)),
    }));
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      history: prev.history.filter(item => item.id !== id),
    }));
  }, []);

  const formatLastSaved = (timestamp: string | null) => {
    if (!timestamp) return 'Не сохранено';
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Workout Trainer</h1>
          <p className="text-muted-foreground">
            Отслеживайте прогресс тренировок с заметками и аудио-записями
          </p>
        </header>

        {!state.currentWorkout ? (
          <LoaderPanel onLoad={handleLoadWorkout} />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{state.currentWorkout.format}</CardTitle>
                    {state.currentWorkout.recommendations.between_exercises && (
                      <CardDescription>
                        Между упражнениями: {state.currentWorkout.recommendations.between_exercises}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <BlocksList
                      blocks={state.currentWorkout.blocks}
                      onUpdateExercise={handleUpdateExercise}
                    />
                  </CardContent>
                </Card>
              </div>

              <aside className="lg:w-80 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Управление</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Сохранено: {formatLastSaved(state.lastSaved)}</span>
                    </div>

                    <Button
                      onClick={handleSaveToHistory}
                      variant="outline"
                      className="w-full"
                    >
                      Сохранить в историю
                    </Button>

                    <Button
                      onClick={() => handleExport(false)}
                      disabled={isExporting}
                      variant="outline"
                      className="w-full"
                    >
                      {isExporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      Экспорт состояния
                    </Button>

                    <Button
                      onClick={() => handleExport(true)}
                      disabled={isExporting}
                      variant="outline"
                      className="w-full"
                    >
                      {isExporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      Экспорт с аудио
                    </Button>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full">
                          <Send className="mr-2 h-4 w-4" />
                          Отправить на сервер
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Отправить на сервер</DialogTitle>
                          <DialogDescription>
                            Введите URL API для отправки результатов
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <Input
                            type="url"
                            placeholder="https://api.example.com/workouts"
                            value={apiUrl}
                            onChange={(e) => setApiUrl(e.target.value)}
                          />
                          <Button
                            onClick={handleSendToApi}
                            disabled={isSending || !apiUrl.trim()}
                            className="w-full"
                          >
                            {isSending ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="mr-2 h-4 w-4" />
                            )}
                            Отправить
                          </Button>
                          {apiError && (
                            <Alert variant="destructive">
                              <AlertDescription>{apiError}</AlertDescription>
                            </Alert>
                          )}
                          {apiSuccess && (
                            <Alert>
                              <AlertDescription>
                                Данные успешно отправлены!
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    <WorkoutHistoryComponent
                      history={state.history}
                      onLoadHistoryItem={handleLoadHistoryItem}
                      onDeleteHistoryItem={handleDeleteHistoryItem}
                    />

                    <Button
                      onClick={() => setState({ currentWorkout: null, history: state.history, lastSaved: null })}
                      variant="secondary"
                      className="w-full"
                    >
                      Загрузить новую тренировку
                    </Button>
                  </CardContent>
                </Card>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
